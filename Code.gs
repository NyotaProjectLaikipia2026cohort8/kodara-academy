/** KODARA Academy Apps Script foundation.
 * Script Properties: KODARA_SPREADSHEET_ID, TURNSTILE_SECRET_KEY,
 * TURNSTILE_EXPECTED_HOSTNAME. Route public traffic through a Cloudflare Worker
 * gateway before production. Proposed pass mark 50% is configurable and is
 * KODARA policy, not Machakos University policy.
 */
const KODARA={PASS_MARK:50,SHEETS:{
Students:["studentId","fullName","email","salt","passwordHash","status","createdAt"],
Sessions:["tokenHash","studentId","expiresAt","createdAt"],
Units:["unitCode","title","year","sequence","status"],
Progress:["studentId","unitCode","state","bestScore","mainAttempts","supplementaryAttempts","updatedAt"],
Attempts:["attemptId","studentId","unitCode","attemptType","score","passed","submittedAt"],
Messages:["messageId","studentId","senderRole","body","createdAt","status"],
Assignments:["assignmentId","studentId","unitCode","driveFileId","fileName","mimeType","status","createdAt"],
Feedback:["feedbackId","assignmentId","mentorId","comment","createdAt"],
CoinTransactions:["transactionId","studentId","reason","amount","createdAt"],
Certificates:["certificateId","studentId","issuedAt","verificationCode","status"],
Enrolments:["enrolmentId","studentId","courseCode","learnerType","learningGoal","status","createdAt"],
StudentProfiles:["studentId","phone","learnerType","learningGoal","consentVersion","consentAt","createdAt"],
QuestionBank:["questionId","unitCode","assessmentVersion","attemptType","prompt","optionsJson","correctAnswer","marks","status","explanation","createdAt","updatedAt"],
AttemptAnswers:["attemptId","studentId","unitCode","assessmentVersion","questionId","selectedAnswer","isCorrect","awardedMarks","submittedAt"],
UnitPrerequisites:["courseCode","unitCode","title","year","sequence","prerequisiteUnitCode","status"]
}};
function doGet(){return out({ok:true,service:"KODARA Academy",status:"ready_for_setup"});}
function doPost(e){try{var b=verifyGatewayRequest_(e);switch(b.action){case"bootstrap":return out(bootstrap());case"register":return out(registerStudent(b));case"login":return out(loginStudent(b));case"getAssessment":return out(getAssessment(b));case"submitAssessment":return out(submitAssessment(b));case"getMyProgress":return out(myProgress(b));case"adminAnalytics":return out(adminAnalytics(b));default:throw Error("Unsupported action.");}}catch(err){console.error(err.stack||err);return out({ok:false,error:String(err.message||"Request failed").slice(0,180)});}}
function bootstrap(){var ss=db();Object.keys(KODARA.SHEETS).forEach(function(n){var s=ss.getSheetByName(n)||ss.insertSheet(n),h=KODARA.SHEETS[n];if(!s.getLastRow())s.appendRow(h);else{var got=s.getRange(1,1,1,Math.max(s.getLastColumn(),h.length)).getValues()[0];if(h.some(function(v,i){return got[i]!==v;}))throw Error("Header mismatch in "+n+"; refusing to overwrite.");}});return{ok:true,sheets:Object.keys(KODARA.SHEETS)};}
function registerStudent(b){
  turnstile(b.turnstileToken);
  var name=req(b.fullName,"Full name"),email=req(b.email,"Email").toLowerCase(),pw=req(b.password,"Password");
  if(name.length>100||email.length>150)throw Error("Name or email is too long.");
  var phone=String(b.phone||"").trim().slice(0,25),learnerType=req(b.learnerType,"Learning pathway");
  var allowedTypes=["first-career","second-career","professional-development","personal-learning"];
  if(allowedTypes.indexOf(learnerType)<0)throw Error("Invalid learning pathway.");
  var courses=Array.isArray(b.courseCodes)?b.courseCodes:(Array.isArray(b.courses)?b.courses:[]);
  var allowedCourses=["computer-science","biomedical-science-technology"];
  if(!courses.length||courses.length>2||courses.some(function(v){return allowedCourses.indexOf(v)<0;}))throw Error("Select one or two valid course pathways.");
  courses=courses.filter(function(v,i,a){return a.indexOf(v)===i;});
  if(courses.length>1&&["second-career","professional-development"].indexOf(learnerType)<0)throw Error("Select second-career or professional-development for a combined pathway.");
  var goal=String(b.learningGoal||"").trim().slice(0,300);
  if(b.consent!==true)throw Error("Registration consent is required.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error("Invalid email.");
  if(pw.length<12)throw Error("Password must be at least 12 characters.");
  if(pw.length>128)throw Error("Password is too long.");
  var lock=LockService.getScriptLock();lock.waitLock(10000);
  var studentSheet=null,profileSheet=null,enrolmentSheet=null,studentRow=null,profileRow=null,enrolmentRows=[];
  try{
    studentSheet=tab("Students");profileSheet=tab("StudentProfiles");enrolmentSheet=tab("Enrolments");
    var rows=studentSheet.getDataRange().getValues();
    if(rows.slice(1).some(function(r){return String(r[2]).toLowerCase()===email;}))throw Error("Email already registered.");
    var id=Utilities.getUuid(),salt=Utilities.getUuid(),now=new Date();
    studentSheet.appendRow([id,name,email,salt,passwordHash_(pw,salt),"ACTIVE",now]);studentRow=studentSheet.getLastRow();
    profileSheet.appendRow([id,phone,learnerType,goal,"KODARA-PRIVACY-2026-12",now,now]);profileRow=profileSheet.getLastRow();
    courses.forEach(function(course){enrolmentSheet.appendRow([Utilities.getUuid(),id,course,learnerType,goal,"ACTIVE",now]);enrolmentRows.push(enrolmentSheet.getLastRow());});
    return{ok:true,studentId:id,enrolments:courses,accountStatus:"ACTIVE",message:"Student account created. You can now sign in when the login portal is available."};
  }catch(err){
    if(enrolmentSheet)enrolmentRows.reverse().forEach(function(r){enrolmentSheet.deleteRow(r);});
    if(profileSheet&&profileRow)profileSheet.deleteRow(profileRow);
    if(studentSheet&&studentRow)studentSheet.deleteRow(studentRow);
    throw err;
  }finally{lock.releaseLock();}
}
function loginStudent(b){turnstile(b.turnstileToken);var email=req(b.email,"Email").toLowerCase(),pw=req(b.password,"Password"),rows=tab("Students").getDataRange().getValues(),r=rows.slice(1).find(function(x){return String(x[2]).toLowerCase()===email&&x[5]==="ACTIVE";});if(!r||!verifyPassword_(pw,String(r[3]),String(r[4])))throw Error("Email or password is incorrect.");var token=Utilities.getUuid()+Utilities.getUuid();tab("Sessions").appendRow([digest(token),r[0],new Date(Date.now()+604800000),new Date()]);return{ok:true,sessionToken:token,student:{studentId:r[0],fullName:r[1],email:r[2]}};}
function assessmentRows_(code,type,version){
  var rows=tab("QuestionBank").getDataRange().getValues().slice(1).filter(function(r){
    return String(r[1])===code&&
      (String(r[3])===type||String(r[3])==="BOTH")&&
      String(r[8]||"").toUpperCase()==="PUBLISHED"&&
      (!version||String(r[2])===version);
  });
  if(!rows.length)throw Error("No published server-side assessment is available for this unit.");
  if(!version){
    rows.sort(function(a,b){return new Date(b[11]||b[10]||0).getTime()-new Date(a[11]||a[10]||0).getTime();});
    version=String(rows[0][2]||"");
    rows=rows.filter(function(r){return String(r[2])===version;});
  }
  if(!version)throw Error("Assessment version is missing.");
  rows.sort(function(a,b){return String(a[0]).localeCompare(String(b[0]));});
  var ids=rows.map(function(r){return String(r[0]);});
  if(new Set(ids).size!==ids.length)throw Error("Published assessment contains duplicate question IDs.");
  return{version:version,rows:rows};
}
function assessmentOptions_(raw){
  var options;try{options=JSON.parse(String(raw||"[]"));}catch(_){throw Error("Assessment options are not valid JSON.");}
  if(!Array.isArray(options)||options.length<2||options.length>8)throw Error("Assessment options are not configured correctly.");
  return options.map(function(option){
    if(typeof option==="string")return{id:option,label:option};
    var id=String(option&& (option.id||option.value)||"").trim();
    var label=String(option&& (option.label||option.text)||"").trim();
    if(!id||!label)throw Error("Assessment option is incomplete.");
    return{id:id,label:label};
  });
}
function assessmentProgress_(studentId,code,type){
  var matches=tab("UnitPrerequisites").getDataRange().getValues().slice(1).filter(function(r){
    return String(r[1])===code&&String(r[6]||"").toUpperCase()==="PUBLISHED";
  });
  if(matches.length!==1)throw Error("Unit progression mapping is not published or is ambiguous.");
  var unit=matches[0],course=String(unit[0]||"");
  if(["computer-science","biomedical-science-technology"].indexOf(course)<0)throw Error("Unit programme mapping is invalid.");
  var enrolled=tab("Enrolments").getDataRange().getValues().slice(1).some(function(r){
    return String(r[1])===studentId&&String(r[2])===course&&String(r[5])==="ACTIVE";
  });
  if(!enrolled)throw Error("You are not actively enrolled in this programme.");
  var prerequisite=String(unit[5]||"").trim();
  if(prerequisite){
    var prior=progressRow(studentId,prerequisite);
    if(!prior||prior[3]!=="PASSED")throw Error("Pass the prerequisite unit before proceeding.");
  }
  var p=progressRow(studentId,code),state=p?p[3]:"IN_PROGRESS";
  if(state==="PASSED")throw Error("Unit already passed.");
  if(type==="SUPPLEMENTARY"&&state!=="SUPPLEMENTARY_REQUIRED")throw Error("Supplementary exam not available.");
  if(type==="MAIN"&&state==="SUPPLEMENTARY_REQUIRED")throw Error("Supplementary exam required first.");
  if(type==="MAIN"&&state==="UNIT_REPEAT_REQUIRED")throw Error("Repeat the whole unit before reassessment.");
  return p;
}
function getAssessment(b){
  var st=session(b.sessionToken),code=req(b.unitCode,"Unit code"),type=String(b.attemptType||"MAIN");
  if(["MAIN","SUPPLEMENTARY"].indexOf(type)<0)throw Error("Invalid assessment type.");
  assessmentProgress_(st.id,code,type);
  var set=assessmentRows_(code,type,"");
  return{ok:true,unitCode:code,attemptType:type,assessmentVersion:set.version,questions:set.rows.map(function(r){
    return{questionId:String(r[0]),prompt:String(r[4]),options:assessmentOptions_(r[5]),marks:Number(r[7])};
  })};
}
function submitAssessment(b){
  var st=session(b.sessionToken),code=req(b.unitCode,"Unit code"),type=String(b.attemptType||""),version=req(b.assessmentVersion,"Assessment version");
  if(["MAIN","SUPPLEMENTARY"].indexOf(type)<0)throw Error("Invalid assessment type.");
  if(!Array.isArray(b.answers)||!b.answers.length||b.answers.length>100)throw Error("Assessment answers are required.");
  var set=assessmentRows_(code,type,version),answerMap=Object.create(null);
  b.answers.forEach(function(answer){
    var qid=req(answer&&answer.questionId,"Question ID"),value=req(answer&&answer.answer,"Answer");
    if(Object.prototype.hasOwnProperty.call(answerMap,qid))throw Error("Duplicate answer submitted.");
    answerMap[qid]=value;
  });
  if(Object.keys(answerMap).length!==set.rows.length)throw Error("Submit one answer for every assessment question.");
  var totalMarks=0,awarded=0,feedback=[],answerRows=[],now=new Date();
  set.rows.forEach(function(r){
    var qid=String(r[0]),selected=answerMap[qid];
    if(!Object.prototype.hasOwnProperty.call(answerMap,qid))throw Error("An assessment answer is missing.");
    var options=assessmentOptions_(r[5]);
    if(!options.some(function(option){return option.id===selected;}))throw Error("An answer does not match a published option.");
    var marks=Number(r[7]);
    if(!Number.isFinite(marks)||marks<=0)throw Error("Assessment marks are not configured correctly.");
    var correct=selected===String(r[6]),earned=correct?marks:0;
    totalMarks+=marks;awarded+=earned;
    answerRows.push(["PENDING",st.id,code,version,qid,selected,correct,earned,now]);
    feedback.push({questionId:qid,correct:correct,explanation:String(r[9]||"")});
  });
  if(totalMarks<=0)throw Error("Assessment total marks must be greater than zero.");
  var mark=Math.round((awarded/totalMarks)*10000)/100;
  var lock=LockService.getScriptLock();lock.waitLock(10000);
  var attemptSheet=null,answerSheet=null,progressSheet=null,attemptRow=0,answerStart=0,progressNumber=0;
  var attemptWritten=false,answersWritten=false,progressWritten=false,p=null,oldProgress=null;
  try{
    p=assessmentProgress_(st.id,code,type);
    oldProgress=p?p.slice(1):null;
    attemptSheet=tab("Attempts");answerSheet=tab("AttemptAnswers");progressSheet=tab("Progress");
    attemptRow=attemptSheet.getLastRow()+1;answerStart=answerSheet.getLastRow()+1;
    progressNumber=p?p[0]:progressSheet.getLastRow()+1;
    var passed=mark>=KODARA.PASS_MARK,next=passed?"PASSED":(type==="MAIN"?"SUPPLEMENTARY_REQUIRED":"UNIT_REPEAT_REQUIRED");
    var attemptId=Utilities.getUuid();
    attemptSheet.appendRow([attemptId,st.id,code,type,mark,passed,now]);attemptWritten=true;
    answerRows.forEach(function(row){row[0]=attemptId;});
    answerSheet.getRange(answerStart,1,answerRows.length,9).setValues(answerRows);answersWritten=true;
    if(!p){
      progressSheet.appendRow([st.id,code,next,mark,type==="MAIN"?1:0,type==="SUPPLEMENTARY"?1:0,now]);
    }else{
      progressSheet.getRange(p[0],1,1,7).setValues([[
        st.id,code,next,Math.max(Number(p[4])||0,mark),
        (Number(p[5])||0)+(type==="MAIN"?1:0),
        (Number(p[6])||0)+(type==="SUPPLEMENTARY"?1:0),now
      ]]);
    }
    progressWritten=true;SpreadsheetApp.flush();
    return{ok:true,attemptId:attemptId,score:mark,awardedMarks:awarded,totalMarks:totalMarks,passed:passed,state:next,passMark:KODARA.PASS_MARK,feedback:feedback,message:passed?"Passed. Next unit unlocked.":type==="MAIN"?"Main exam failed; supplementary required.":"Supplementary failed; repeat the whole unit."};
  }catch(error){
    if(progressWritten){
      if(p&&oldProgress)progressSheet.getRange(progressNumber,1,1,7).setValues([oldProgress]);
      else if(progressNumber<=progressSheet.getLastRow())progressSheet.deleteRow(progressNumber);
    }
    if(answersWritten&&answerStart<=answerSheet.getLastRow())answerSheet.deleteRows(answerStart,answerRows.length);
    if(attemptWritten&&attemptRow<=attemptSheet.getLastRow())attemptSheet.deleteRow(attemptRow);
    throw error;
  }finally{lock.releaseLock();}
}
function myProgress(b){var st=session(b.sessionToken),rows=tab("Progress").getDataRange().getValues().slice(1);return{ok:true,progress:rows.filter(function(r){return r[0]===st.id;}).map(function(r){return{unitCode:r[1],state:r[2],bestScore:r[3],mainAttempts:r[4],supplementaryAttempts:r[5]};})};}
/** Aggregate-only administrator analytics. Set KODARA_ADMIN_EMAILS in Script Properties. */
function adminAnalytics(b){
  var st=session(b.sessionToken);
  var allowed=String(PropertiesService.getScriptProperties().getProperty("KODARA_ADMIN_EMAILS")||"").toLowerCase().split(",").map(function(x){return x.trim();}).filter(Boolean);
  if(!allowed.length||allowed.indexOf(String(st.email).toLowerCase())<0)throw Error("Administrator access is not authorized.");
  var students=tab("Students").getDataRange().getValues().slice(1).filter(function(r){return r[0];});
  var enrolments=tab("Enrolments").getDataRange().getValues().slice(1).filter(function(r){return r[0];});
  var units=tab("Units").getDataRange().getValues().slice(1).filter(function(r){return r[0];});
  var progress=tab("Progress").getDataRange().getValues().slice(1).filter(function(r){return r[0];});
  var attempts=tab("Attempts").getDataRange().getValues().slice(1).filter(function(r){return r[0];});
  var scores=attempts.map(function(r){return Number(r[4]);}).filter(function(n){return Number.isFinite(n)&&n>=0&&n<=100;});
  var passedAttempts=attempts.filter(function(r){return r[5]===true||String(r[5]).toLowerCase()==="true";}).length;
  var states={PASSED:0,IN_PROGRESS:0,SUPPLEMENTARY_REQUIRED:0,UNIT_REPEAT_REQUIRED:0};
  progress.forEach(function(r){var k=String(r[2]||"");if(Object.prototype.hasOwnProperty.call(states,k))states[k]++;});
  var byCourse={};
  enrolments.forEach(function(r){var code=String(r[2]||"Unassigned");if(!byCourse[code])byCourse[code]={courseCode:code,enrolments:0,activeEnrolments:0,students:{}};byCourse[code].enrolments++;if(r[5]==="ACTIVE")byCourse[code].activeEnrolments++;byCourse[code].students[String(r[1])]=true;});
  var courses=Object.keys(byCourse).sort().map(function(k){var x=byCourse[k];return{courseCode:x.courseCode,enrolments:x.enrolments,activeEnrolments:x.activeEnrolments,students:Object.keys(x.students).length};});
  var byUnit=units.map(function(u){var rows=progress.filter(function(p){return p[1]===u[0];});var unitScores=rows.map(function(p){return Number(p[3]);}).filter(function(n){return Number.isFinite(n)&&n>=0&&n<=100;});return{unitCode:String(u[0]),title:String(u[1]||""),year:Number(u[2])||null,studentsTracked:rows.length,passed:rows.filter(function(p){return p[2]==="PASSED";}).length,averageBestScore:unitScores.length?Math.round(unitScores.reduce(function(a,b){return a+b;},0)/unitScores.length*10)/10:null};});
  console.info("KODARA_ADMIN_ANALYTICS",JSON.stringify({administrator:st.email,studentCount:students.length}));
  return{ok:true,generatedAt:new Date().toISOString(),scope:"aggregate_only",students:{total:students.length,active:students.filter(function(r){return r[5]==="ACTIVE";}).length},courses:courses,curriculum:{units:units.length,trackedProgressRows:progress.length,states:states,byUnit:byUnit},assessments:{attempts:attempts.length,averageScore:scores.length?Math.round(scores.reduce(function(a,b){return a+b;},0)/scores.length*10)/10:null,passRate:attempts.length?Math.round(passedAttempts/attempts.length*1000)/10:0,passedAttempts:passedAttempts}};
}
function session(token){if(!token)throw Error("Sign in required.");var h=digest(String(token)),r=tab("Sessions").getDataRange().getValues().slice(1).find(function(x){return x[0]===h&&new Date(x[2]).getTime()>Date.now();});if(!r)throw Error("Session expired.");var s=tab("Students").getDataRange().getValues().slice(1).find(function(x){return x[0]===r[1]&&x[5]==="ACTIVE";});if(!s)throw Error("Student account unavailable.");return{id:s[0],name:s[1],email:s[2]};}
function progressRow(id,code){var rows=tab("Progress").getDataRange().getValues();for(var i=1;i<rows.length;i++)if(rows[i][0]===id&&rows[i][1]===code)return[i+1].concat(rows[i].slice(0,7));return null;}
function turnstile(token){if(!token)throw Error("Security check required.");var p=PropertiesService.getScriptProperties(),secret=p.getProperty("TURNSTILE_SECRET_KEY");if(!secret)throw Error("Turnstile is not configured.");var r=UrlFetchApp.fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"post",payload:{secret:secret,response:token},muteHttpExceptions:true}),v=JSON.parse(r.getContentText()||"{}"),host=p.getProperty("TURNSTILE_EXPECTED_HOSTNAME");if(!v.success||(host&&v.hostname!==host))throw Error("Security verification failed.");}
function db(){var id=PropertiesService.getScriptProperties().getProperty("KODARA_SPREADSHEET_ID");if(!id)throw Error("Set KODARA_SPREADSHEET_ID in Script Properties.");return SpreadsheetApp.openById(id);}
function tab(n){var s=db().getSheetByName(n);if(!s)throw Error("Run bootstrap first.");return s;}
function digest(s){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,s,Utilities.Charset.UTF_8).map(function(b){return("0"+((b+256)%256).toString(16)).slice(-2);}).join("");}
function req(v,n){v=String(v||"").trim();if(!v)throw Error(n+" required.");return v;}
function out(v){return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);}

/** All public actions must arrive through Cloudflare. KODARA_GATEWAY_SECRET is a Script Property, never source-controlled. */
function verifyGatewayRequest_(e){
  var raw=(e&&e.postData&&e.postData.contents)||"";
  if(raw.length>20000)throw Error("Request too large.");
  var envelope;try{envelope=JSON.parse(raw);}catch(_){throw Error("Invalid gateway request.");}
  if(!envelope||typeof envelope.payload!=="string"||typeof envelope.timestamp!=="string"||typeof envelope.signature!=="string")throw Error("Gateway authentication required.");
  var ts=Number(envelope.timestamp),now=Math.floor(Date.now()/1000);
  if(!Number.isFinite(ts)||Math.abs(now-ts)>300)throw Error("Gateway request expired.");
  var secret=PropertiesService.getScriptProperties().getProperty("KODARA_GATEWAY_SECRET");
  if(!secret)throw Error("Gateway is not configured.");
  var expected=Utilities.base64Encode(Utilities.computeHmacSha256Signature(envelope.timestamp+"\n"+envelope.payload,secret,Utilities.Charset.UTF_8));
  if(!constantTimeEqual_(expected,envelope.signature))throw Error("Gateway authentication failed.");
  try{return JSON.parse(envelope.payload);}catch(_){throw Error("Invalid registration payload.");}
}
function constantTimeEqual_(a,b){
  a=String(a);b=String(b);var diff=a.length^b.length,n=Math.max(a.length,b.length);
  for(var i=0;i<n;i++)diff|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);
  return diff===0;
}

/** PBKDF2-HMAC-SHA256 for newly registered passwords; legacy SHA-256 hashes remain verifiable. */
function passwordHash_(password,salt){
  var iterations=100000,saltBytes=Utilities.newBlob(salt).getBytes();
  var block=saltBytes.concat([0,0,0,1]);
  var u=Utilities.computeHmacSha256Signature(block,password,Utilities.Charset.UTF_8);
  var t=u.map(function(v){return v&255;});
  for(var i=1;i<iterations;i++){
    u=Utilities.computeHmacSha256Signature(u,password,Utilities.Charset.UTF_8);
    for(var j=0;j<t.length;j++)t[j]^=(u[j]&255);
  }
  return "pbkdf2-sha256$"+iterations+"$"+t.map(function(v){return("0"+v.toString(16)).slice(-2);}).join("");
}
function verifyPassword_(password,salt,stored){
  if(stored.indexOf("pbkdf2-sha256$")===0){
    var parts=stored.split("$"),iterations=Number(parts[1]),expected=parts[2];
    if(!Number.isInteger(iterations)||iterations<10000||iterations>200000||!expected)return false;
    var actual=passwordHashIterations_(password,salt,iterations);
    return constantTimeEqual_(actual,expected);
  }
  return constantTimeEqual_(digest(salt+password),stored);
}
function passwordHashIterations_(password,salt,iterations){
  var block=Utilities.newBlob(salt).getBytes().concat([0,0,0,1]);
  var u=Utilities.computeHmacSha256Signature(block,password,Utilities.Charset.UTF_8);
  var t=u.map(function(v){return v&255;});
  for(var i=1;i<iterations;i++){
    u=Utilities.computeHmacSha256Signature(u,password,Utilities.Charset.UTF_8);
    for(var j=0;j<t.length;j++)t[j]^=(u[j]&255);
  }
  return t.map(function(v){return("0"+v.toString(16)).slice(-2);}).join("");
}