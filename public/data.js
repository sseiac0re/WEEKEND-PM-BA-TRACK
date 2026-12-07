/* ===== CONTENT ===== */
const L=(id,track,title,min,desc,points,res)=>({id,type:'lesson',track,title,min,desc,points:points||[],res:res||null,steps:[]});
const A=(id,track,title,min,desc,steps,res)=>({id,type:'activity',track,title,min,desc,points:[],res:res||null,steps:steps||[]});
const C=(id,track,title,min,desc,steps,res)=>({id,type:'cert',track,title,min,desc,points:[],res:res||null,steps:steps||[]});
const R=(name,url)=>({name,url});

const PHASES=[
{id:'p1',name:'Core PM & Tactical BA Foundations',months:'Months 1–5',
 blurb:'Learn the PM lifecycle and the paperwork behind it, and add the BA basics you will use in IT projects: gathering requirements, mapping processes, and tracing requirements to deliverables.',
 sessions:[
 {id:'p1s1',label:'Session 1 – What project management is',items:[
  L('p1s1a','PM','What project management is',30,'A project is a temporary effort that produces something unique. Project management is how you plan and steer it.',
   ['A project has a defined start and end and a specific result; ongoing operations do not.','PMI describes predictive, adaptive and hybrid approaches. Which one fits depends on how clear the requirements are.','A specialist usually supports the project manager: tracking tasks, chasing updates, keeping documents current.'],
   R('PMI – What is project management','https://www.pmi.org/about/what-is-project-management')),
  L('p1s1b','PM','The project life cycle',35,'Most projects move through five phases: initiating, planning, executing, monitoring and controlling, and closing.',
   ['Initiating: justify the project and name the sponsor.','Planning: scope, schedule, budget, risks, communication.','Executing and monitoring run together: do the work while tracking progress against the plan.','Closing: hand over, confirm acceptance, capture lessons learned.'],
   R('Asana – Project management phases','https://asana.com/resources/project-management-phases')),
  L('p1s1c','PM','The triple constraint: scope, time, cost',30,'Changing one of scope, time or cost almost always affects the others.',
   ['Adding scope usually needs more time, more money, or both.','Quality is often drawn in the middle: cutting corners to hit a date or budget costs quality.','When someone asks for a change, ask which constraint moves.'],
   R('Asana – Project management triangle','https://asana.com/resources/project-management-triangle')),
  A('p1s1d','PM','Map your current role',40,'List what you already do that counts as project work, so you have a baseline to grow from.',
   ['List 10 tasks you did in the last month.','Tag each one: tracking, coordinating, reporting, documenting, other.','Circle the two you want to get better at.'])
 ]},
 {id:'p1s2',label:'Session 2 – Stakeholders and the project charter',items:[
  L('p1s2a','PM','Stakeholders and how to map them',35,'A stakeholder is anyone affected by the project or able to affect it.',
   ['Sort stakeholders by influence and interest to decide how closely to manage each one.','Sponsors, users, IT, vendors and approvers all count.'],
   R('Asana – Project stakeholders','https://asana.com/resources/project-stakeholder')),
  L('p1s2b','PM','Writing a project charter',40,'The charter is a short document that authorises the project and states why it exists.',
   ['Typical contents: purpose, objectives, scope, key stakeholders, high-level risks, sponsor.','Keep it to one or two pages so people actually read it.'],
   R('Asana – Project charter','https://asana.com/resources/project-charter')),
  L('p1s2c','PM','SMART objectives',25,'Objectives should be specific, measurable, achievable, relevant and time-bound.',
   ['Weak: improve the onboarding process. Better: cut onboarding time from 10 days to 6 by 30 June.'],
   R('Asana – SMART goals','https://asana.com/resources/professional-goals')),
  A('p1s2d','PM','Draft a one-page charter',60,'Write a charter for a real or upcoming project at work.',
   ['Write the purpose in two sentences.','List 3 SMART objectives.','Name the sponsor and the main stakeholders.','List what is in and out of scope.'])
 ]},
 {id:'p1s3',label:'Session 3 – BA basics: needs vs wants',items:[
  L('p1s3a','BA','Business needs vs stakeholder wants',35,'A want is a proposed solution ("add a dashboard"). A business need is the problem or goal behind it ("managers cannot see delays until it is too late").',
   ['Ask what problem the request solves and what happens if nothing changes.','Record the need first, then evaluate solutions against it.'],
   R('Heflo – Requirements vs business needs','https://www.heflo.com/blog/requirements-vs-business-needs')),
  L('p1s3b','BA','Requirements gathering basics',40,'Gathering requirements means finding out, confirming and documenting what stakeholders need from a solution.',
   ['Common methods: interviews, workshops, observation, document review, surveys.','Write requirements so they are clear, testable and traceable.'],
   R('Asana – Requirements gathering','https://asana.com/resources/requirements-gathering')),
  L('p1s3c','BA','Types of requirements',30,'The BABOK Guide groups requirements into business, stakeholder, solution (functional and non-functional) and transition requirements.',
   ['Business: why the organisation is doing this.','Functional: what the system should do. Non-functional: how well (speed, security, availability).','Transition: what is needed to move to the new solution, such as training or data migration.'],
   R('IIBA – BABOK Guide overview','https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/')),
  A('p1s3d','BA','Ask "why" on a real request',45,'Take one real request from a stakeholder and trace it back to the underlying need.',
   ['Write the request exactly as it was given.','Ask why up to five times, writing down each answer.','Rewrite it as: the business needs ____ so that ____.','Note two other ways the need could be met.'])
 ]},
 {id:'p1s4',label:'Session 4 – BA basics: As-Is and To-Be process maps',items:[
  L('p1s4a','BA','Swimlane diagrams',40,'A swimlane diagram shows who does each step in a process, with one lane per person, team or system.',
   ['Handoffs between lanes are where delays and errors tend to hide.','Keep steps short: a verb and an object, such as "approve request".'],
   R('Lucid – What is a swimlane diagram','https://lucid.co/lucidchart/tutorial/swimlane-diagram')),
  L('p1s4b','BA','As-Is vs To-Be',30,'As-Is is how the process works today. To-Be is the improved process you are proposing.',
   ['Map As-Is first, honestly, including workarounds.','Mark pain points on the As-Is, then design the To-Be to remove them.','The gap between the two is a source of requirements. This link is a general process-mapping guide.'],
   R('Miro – Process mapping guide','https://miro.com/blog/as-is-to-be-process-mapping')),
  A('p1s4c','BA','Draw an As-Is and To-Be swimlane',80,'Pick a process you touch weekly, such as access requests or report approvals.',
   ['List the people, teams and systems involved: these are your lanes.','Draw the As-Is with every step and handoff.','Mark three pain points: waiting, rework, unclear ownership.','Redraw the process as a To-Be and note what changed and why.'])
 ]},
 {id:'p1s5',label:'Session 5 – Scope, WBS and traceability',items:[
  L('p1s5a','PM','Scope statements and scope creep',30,'A scope statement says what is in, what is out, and what counts as done. Scope creep is untracked growth beyond it.',
   ['Write down exclusions as well as inclusions.','Route every change through a change request, even a small one.'],
   R('Asana – Project scope','https://asana.com/resources/project-scope')),
  L('p1s5b','PM','Work breakdown structure (WBS)',35,'A WBS breaks the deliverables into smaller parts you can estimate and assign.',
   ['Break down by deliverable, not by activity.','Stop when a piece is small enough to estimate and give to one owner.'],
   R('Asana – Work breakdown structure','https://asana.com/resources/work-breakdown-structure')),
  L('p1s5c','BA','Requirements traceability',35,'Traceability links each requirement to where it came from and to what delivers and tests it.',
   ['Forward: requirement to design, deliverable, test.','Backward: deliverable to the requirement that justifies it.','It makes impact analysis fast: if a requirement changes, you can see what is affected.'],
   R('Wikipedia – Requirements traceability','https://en.wikipedia.org/wiki/Requirements_traceability')),
  A('p1s5d','BA','Build a requirement-to-deliverable tracker',60,'A simple spreadsheet is enough. This is the tracker you will keep using on real projects.',
   ['Columns: ID, requirement, source, priority, deliverable, test or acceptance check, status.','Fill in at least 10 rows from your charter project.','Add a "last changed" column and update it whenever scope moves.'])
 ]},
 {id:'p1s6',label:'Session 6 – Schedule and responsibilities',items:[
  L('p1s6a','PM','Gantt charts',35,'A Gantt chart shows tasks as bars on a timeline, with dependencies between them.',
   ['Mark milestones as zero-length points, not tasks.','Show dependencies so a slip in one task visibly moves the next.'],
   R('Asana – Gantt chart basics','https://asana.com/resources/gantt-chart-basics')),
  L('p1s6b','PM','Critical path',35,'The critical path is the longest chain of dependent tasks. It sets the earliest finish date.',
   ['Delaying a critical-path task delays the project.','Tasks off the path have float: slack they can use without moving the end date.'],
   R('Asana – Critical path method','https://asana.com/resources/critical-path-method')),
  L('p1s6c','PM','RACI charts',25,'RACI assigns each task a Responsible, Accountable, Consulted and Informed party.',
   ['Each task should have exactly one Accountable person.'],
   R('Asana – RACI charts','https://asana.com/resources/raci-chart')),
  A('p1s6d','PM','Schedule and RACI for your charter project',70,'Turn your WBS into a timeline and assign owners.',
   ['Estimate each task in days.','Add dependencies and find the critical path.','Build a RACI with one Accountable person per task.'])
 ]},
 {id:'p1s7',label:'Session 7 – Risks, issues and communication',items:[
  L('p1s7a','PM','Risk registers',35,'A risk is something that might happen. A risk register records each risk, its likelihood, impact, owner and response.',
   ['A risk that has already happened becomes an issue.','Each risk needs a named owner and a planned response.'],
   R('Asana – Risk register','https://asana.com/resources/risk-register')),
  L('p1s7b','PM','RAID logs',25,'RAID tracks Risks, Assumptions, Issues and Dependencies in one place.',
   ['Assumptions are things you are treating as true without proof. Write them down so they can be challenged.'],
   R('Atlassian – RAID log','https://www.atlassian.com/agile/project-management/raid-log')),
  L('p1s7c','PM','Communication plans',30,'A communication plan says who gets what information, how often, and through which channel.',
   ['Match the detail to the audience: sponsors want outcomes, delivery teams want specifics.'],
   R('Asana – Communication plan','https://asana.com/resources/communication-plan')),
  A('p1s7d','PM','Create a RAID log and communication plan',60,'Use your charter project.',
   ['List 8 risks with likelihood, impact, owner and response.','List at least 3 assumptions and 3 dependencies.','Write a stakeholder-by-stakeholder communication plan.'])
 ]},
 {id:'p1s8',label:'Session 8 – Change control and status reporting',items:[
  L('p1s8a','PM','Change control',30,'A change control process stops scope growing by accident.',
   ['Typical flow: request, assess impact on scope, time and cost, decide, update the plan.','Ask why the change is needed before sizing it.'],
   R('Asana – Change control process','https://asana.com/resources/change-control-process')),
  L('p1s8b','PM','Status reports that get read',25,'Keep a status report to three things: what is done, what is next, and what is blocked.',
   ['Lead with an overall status and the decision you need, if any.'],
   R('Asana – Status report template','https://asana.com/templates/status-report')),
  A('p1s8c','PM','Write a change request form and a status report',70,'Create both documents for your charter project.',
   ['Change request form: description, reason, impact on scope/time/cost, decision, approver.','Write a one-page status report using real or realistic data.'])
 ]},
 {id:'p1s9',label:'Session 9 – Phase 1 checkpoint',items:[
  A('p1s9a','PM','Assemble your one-project starter pack',120,'Combine your artifacts into one folder you could show a manager.',
   ['Charter and SMART objectives.','As-Is and To-Be swimlanes.','Requirement-to-deliverable tracker.','WBS, schedule and RACI.','RAID log, communication plan and change request form.']),
  A('p1s9b','PM','Self-review and gap list',40,'Read the pack as a stranger would and list what is unclear or missing.',
   ['Can someone tell what is in and out of scope?','Does every requirement link to a deliverable?','Write 3 things to improve.'])
 ]}
]},
{id:'p2',name:'Certification & Methodology Depth',months:'Months 6–11',
 blurb:'Earn free PM and BA credentials and go deeper on Agile: user stories, acceptance criteria, backlog prioritisation and Scrum/Kanban practice.',
 sessions:[
 {id:'p2s1',label:'Session 1 – Agile and Scrum foundations',items:[
  L('p2s1a','Agile','The Agile Manifesto',25,'Four values and twelve principles behind Agile ways of working.',
   ['Values include responding to change over following a plan, and working software over comprehensive documentation.','It does not say documentation or planning are bad; it says what to favour when they conflict.'],
   R('Agile Manifesto','https://agilemanifesto.org/')),
  L('p2s1b','Agile','Read the official Scrum Guide',60,'The short, free source document for Scrum. Read it end to end once.',
   ['Note the accountabilities, events and artifacts.','Write down three questions you still have after reading.'],
   R('Scrum Guide','https://scrumguides.org/scrum-guide.html')),
  L('p2s1c','Agile','Scrum roles',30,'Product Owner, Scrum Master and Developers each own different things.',
   ['The Product Owner owns the product backlog and its ordering.','The Scrum Master helps the team follow Scrum and removes impediments.'],
   R('Atlassian – Scrum roles','https://www.atlassian.com/agile/scrum/roles')),
  C('p2s1d','Agile','Take the Scrum Open self-assessment',30,'A free self-check from Scrum.org. It does not give a certificate.',
   ['Take Scrum Open and note your score.','Review the questions you missed in the Scrum Guide.'],
   R('Scrum.org – Open Assessments','https://www.scrum.org/open-assessments'))
 ]},
 {id:'p2x1',label:'Free Scrum certificate: SkillUP',items:[
  C('p2x1a','Agile','SkillUP – Agile Scrum Foundations',120,'Free course of about 2 hours with a free completion certificate. Covers Scrum principles, sprint events, roles, artifacts and the INVEST checklist for user stories.',
   ['Enrol in the free course and finish all lessons.','Download the certificate.'],
   R('SkillUP – Agile Scrum Foundations','https://www.simplilearn.com/free-agile-scrum-foundations-course-skillup')),
  A('p2x1b','Agile','Summarise Scrum on one page',30,'Without looking at your notes, write how a sprint works, then check it against the Scrum Guide.',
   ['Write the roles, events and artifacts from memory.','Compare with the Scrum Guide and fix the gaps.'])
 ]},
 {id:'p2s2',label:'Session 2 – User stories and acceptance criteria',items:[
  L('p2s2a','Agile','Writing user stories',40,'Format: "As a [user], I want [goal], so that [reason]." The "so that" ties the story to a business need.',
   ['One story, one outcome. If a story needs "and", consider splitting it.','A commonly used checklist is INVEST: Independent, Negotiable, Valuable, Estimable, Small, Testable.'],
   R('Atlassian – User stories','https://www.atlassian.com/agile/project-management/user-stories')),
  L('p2s2b','Agile','Writing acceptance criteria',35,'Acceptance criteria are the conditions a story must meet to be accepted.',
   ['Each criterion should be testable: pass or fail, not a matter of opinion.','One common format is Given / When / Then.','Acceptance criteria later become your UAT test cases.'],
   R('Atlassian – Acceptance criteria','https://www.atlassian.com/work-management/project-management/acceptance-criteria')),
  A('p2s2c','Agile','Write 6 user stories with acceptance criteria',80,'Use a real feature, or turn your Phase 1 requirements into stories.',
   ['Write each story in the As a / I want / so that format.','Add 3 to 5 testable acceptance criteria to each.','Link each story ID to a row in your requirement tracker.'])
 ]},
 {id:'p2s3',label:'Session 3 – Prioritising and planning',items:[
  L('p2s3a','Agile','MoSCoW prioritisation',25,'Sort requirements into Must have, Should have, Could have and Won’t have (this time).',
   ['Musts are what the release fails without. Be strict, or everything becomes a Must.'],
   R('ProductPlan – MoSCoW','https://www.productplan.com/glossary/moscow-prioritization/')),
  L('p2s3b','Agile','Sprint planning',30,'The team picks backlog items it can finish in the sprint and agrees a sprint goal.',
   ['Plan from the team’s recent velocity or capacity, not from wishes.'],
   R('Atlassian – Sprint planning','https://www.atlassian.com/agile/scrum/sprint-planning')),
  L('p2s3c','Agile','Story points',30,'Story points are relative estimates of effort, complexity and uncertainty, not hours.',
   ['Compare each story to one you already know, rather than guessing hours.'],
   R('Atlassian – Story points','https://www.atlassian.com/agile/project-management/estimation')),
  A('p2s3d','Agile','Prioritise a backlog and plan a mock sprint',70,'Use your 6 stories plus a few more.',
   ['Tag each story with MoSCoW.','Pick a sprint goal and choose stories that fit one week.','Write down what you left out and why.'])
 ]},
 {id:'p2s4',label:'Session 4 – Kanban and retrospectives',items:[
  L('p2s4a','Agile','Kanban',30,'Kanban visualises work on a board and limits how much is in progress at once.',
   ['Work-in-progress limits expose bottlenecks.','Measure how long items take from start to finish.'],
   R('Atlassian – Kanban','https://www.atlassian.com/agile/kanban')),
  L('p2s4b','Agile','Retrospectives',25,'A retrospective asks what went well, what did not, and what to change next time.',
   ['Leave with one or two concrete actions that have owners.'],
   R('Atlassian – Retrospective play','https://www.atlassian.com/team-playbook/plays/retrospective')),
  A('p2s4c','Agile','Build a Kanban board for your real work',45,'Use any free board tool, or sticky notes.',
   ['Columns: To do, In progress, Done.','Set a WIP limit on In progress.','Move tasks for a week and note where they get stuck.']),
  A('p2s4d','Agile','Run a 20-minute mini retrospective',35,'Do it on a real piece of work with yourself or a colleague.',
   ['Ask: what went well, what was hard, what will we try.','Write down one action with an owner and a date.'])
 ]},
 {id:'p2x2',label:'Free Agile badge: IBM SkillsBuild',items:[
  C('p2x2a','Agile','IBM SkillsBuild – Agile Explorer',150,'Free badge made of three modules: A Taste of Agile, Agile Operations Fundamentals and Agile Program Fundamentals. Course length is listed only as hours, so split it across two sittings if needed.',
   ['Use your free IBM SkillsBuild account.','Pass each module assessment with 80% or higher.','Save the Credly badge link.'],
   R('Credly – IBM SkillsBuild Agile Explorer','https://www.credly.com/org/ibm-skillsbuild/badge/agile-explorer'))
 ]},
 {id:'p2s5',label:'Session 5 – Free PM badge: IBM SkillsBuild',items:[
  C('p2s5a','PM','IBM SkillsBuild – Project Management Fundamentals',150,'Free badge designed with the International Project Management Association. Course length is listed only as hours, so split it across two sittings if needed.',
   ['Create a free IBM SkillsBuild account.','Complete the course and pass the final assessment with 80% or higher.','Save the Credly badge link in your notes.'],
   R('Credly – IBM SkillsBuild PM Fundamentals','https://www.credly.com/org/ibm-skillsbuild/badge/project-management-fundamentals'))
 ]},
 {id:'p2x3',label:'Free PM certificate: SkillUP',items:[
  C('p2x3a','PM','SkillUP – Project Management for Beginners',120,'Free course of about 2 hours with a free completion certificate. Covers planning, scope, risk and stakeholder management, and projects vs. programs.',
   ['Enrol in the free course and finish all lessons.','Download the certificate.'],
   R('SkillUP – Project Management for Beginners','https://www.simplilearn.com/free-project-management-beginners-course-skillup'))
 ]},
 {id:'p2s6',label:'Session 6 – Free BA certificate: Introduction',items:[
  C('p2s6a','BA','SkillUP – Introduction to Business Analysis',120,'Free course of about 2 hours with a free completion certificate. Covers BA roles, core knowledge areas and Excel for BA.',
   ['Enrol in the free course and finish all lessons.','Download the certificate.'],
   R('SkillUP – Introduction to Business Analysis','https://www.simplilearn.com/introduction-to-business-analysis-free-course-skillup')),
  A('p2s6b','BA','Write a one-page BA role summary in your own words',35,'What does a BA do in an IT project, and where does it overlap with your job?',
   ['List 5 BA tasks you already do or could do now.','List 3 skills you want to build.'])
 ]},
 {id:'p2s7',label:'Session 7 – BA Basics course, part 1',items:[
  C('p2s7a','BA','SkillUP – Business Analysis Basics (first half)',150,'About 5 hours in total, aligned to BABOK v3. Free, with a free certificate. Do the first half now.',
   ['Complete the first half of the lessons.','Write 5 key terms in your notes.'],
   R('SkillUP – Business Analysis Basics','https://www.simplilearn.com/cbap-basics-skillup'))
 ]},
 {id:'p2s8',label:'Session 8 – BA Basics course, part 2',items:[
  C('p2s8a','BA','SkillUP – Business Analysis Basics (second half)',150,'Finish the course and download the free certificate.',
   ['Complete the remaining lessons.','Download the certificate.'],
   R('SkillUP – Business Analysis Basics','https://www.simplilearn.com/cbap-basics-skillup')),
  L('p2s8b','BA','The six BABOK knowledge areas',35,'BABOK v3 groups BA work into six areas.',
   ['Business Analysis Planning and Monitoring; Elicitation and Collaboration; Requirements Life Cycle Management.','Strategy Analysis; Requirements Analysis and Design Definition; Solution Evaluation.'],
   R('IIBA – BABOK Guide overview','https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/'))
 ]},
 {id:'p2x4',label:'Free badges: Salesforce Trailhead',items:[
  C('p2x4a','PM','Trailhead – Learn Project Management Essentials',80,'A free trail of two modules (about 40 minutes each) on scope, schedule, risk and methodologies. Each module earns a badge.',
   ['Create a free Trailhead account.','Complete both modules and keep the badges.'],
   R('Trailhead – Project Management Essentials trail','https://trailhead.salesforce.com/content/learn/trails/learn-project-management-essentials')),
  C('p2x4b','BA','Trailhead – Get Started as a Salesforce Business Analyst',125,'Seven short modules (about 2 hours) including writing user stories and process mapping. The examples use Salesforce, but the BA skills carry over.',
   ['Complete all seven modules.','Pick one example and redo it for a process at your own workplace.'],
   R('Trailhead – Business Analyst trail','https://trailhead.salesforce.com/content/learn/trails/get-started-as-a-salesforce-business-analyst'))
 ]},
 {id:'p2s9',label:'Session 9 – Jira basics and tools',items:[
  C('p2s9a','Agile','Atlassian – Jira Work Management learning path',90,'Three short free courses and a final assessment for an Atlassian badge. The source post is undated, so check the Atlassian catalog if the link has moved.',
   ['Complete the three courses.','Pass the final assessment to earn the badge.'],
   R('Atlassian Community – free Jira training','https://community.atlassian.com/forums/New-to-Jira-articles/New-Free-Jira-Work-Management-training-from-Atlassian/ba-p/2432579')),
  A('p2s9b','Agile','Set up a sample board with stories and statuses',60,'Mirror your stories from Session 2 of this phase.',
   ['Create epics or labels for each area.','Add your user stories with acceptance criteria in the description.','Move them through a simple workflow.'])
 ]},
 {id:'p2x5',label:'Project tools: monday academy',items:[
  C('p2x5a','PM','monday academy – one free learning path',90,'monday academy lessons and learning paths are free and award badges. Time-box this to one path.',
   ['Create a free monday.com account if you do not have one.','Finish one learning path and keep the badge.'],
   R('monday academy','https://monday.com/academy')),
  A('p2x5b','PM','Compare a Jira board and a monday board',45,'Set up the same five tasks in both tools and note what is easier or harder.',
   ['Recreate five real tasks with owners and due dates in each tool.','Write three differences that would matter to your team.'])
 ]},
 {id:'p2s10',label:'Session 10 – Elicitation in practice',items:[
  L('p2s10a','BA','Elicitation techniques',35,'Elicitation is how you draw out requirements from people.',
   ['Interviews suit detail from one person; workshops suit alignment across groups.','Observation shows what people do, which can differ from what they say.','Always send written notes afterwards and ask for corrections.'],
   R('Asana – Requirements gathering','https://asana.com/resources/requirements-gathering')),
  A('p2s10b','BA','Shadow a discovery or requirements session',90,'Sit in on a real session at work. Take notes, do not lead.',
   ['Write down every question the BA or PM asks.','Note which requirements were stated and which were assumed.','Afterwards, turn the notes into 3 user stories.'])
 ]},
 {id:'p2s11',label:'Session 11 – PM Basics (GoSkills), part 1',items:[
  C('p2s11a','PM','GoSkills – Project Management Basics (first half)',225,'About 7.5 hours in 14 lessons, offered through a plan with a 7-day free trial. Start both halves within the same trial week.',
   ['Start the free trial and note the end date.','Complete the first half of the lessons.'],
   R('GoSkills – Project Management Basics','https://www.goskills.com/course/project-management-basics'))
 ]},
 {id:'p2s12',label:'Session 12 – PM Basics (GoSkills), part 2',items:[
  C('p2s12a','PM','GoSkills – Project Management Basics (second half)',225,'Finish the course and the final test. The certificate cost is not stated on the course page, so check before paying anything.',
   ['Finish all lessons and the final test.','Check the certificate price before deciding to buy it.'],
   R('GoSkills – Project Management Basics','https://www.goskills.com/course/project-management-basics'))
 ]},
 {id:'p2s13',label:'Session 13 – Phase 2 checkpoint',items:[
  A('p2s13a','PM','Build your PM + BA toolkit folder',90,'Collect your best templates in one place.',
   ['Charter, requirement tracker, user story template, acceptance criteria template.','RAID log, change request, status report, Kanban board.']),
  A('p2s13b','PM','Update your resume and LinkedIn with badges and skills',60,'Add the credentials you earned and the artifacts you can show.',
   ['List each badge or certificate with the issuer and date.','Add one bullet for each of: requirements, process mapping, user stories, risk tracking.'])
 ]}
]},
{id:'p3',name:'Specialization & Strategic Execution',months:'Months 12–24+',
 blurb:'Budgeting, resource and man-day estimation, UAT coordination, and a capstone that ties PM and BA together. Go at your own pace; this phase is meant to run alongside real projects.',
 sessions:[
 {id:'p3s1',label:'Session 1 – Budgeting and cost tracking',items:[
  L('p3s1a','PM','Project budget basics',35,'A project budget turns the WBS into cost: labour, vendors, licences, equipment and a contingency.',
   ['Direct costs tie to the project; overheads are shared.','Keep a contingency for known risks and track how it is used.'],null),
  L('p3s1b','PM','Cost variance and earned value',40,'Earned value compares work done with money spent and work planned.',
   ['Cost variance = earned value − actual cost. A negative number means over budget.','CPI = earned value ÷ actual cost. Below 1 means you are getting less than you pay for.','Schedule variance = earned value − planned value.'],
   R('Asana – Cost variance formula','https://asana.com/resources/cost-variance-formula')),
  A('p3s1c','PM','Build a planned-vs-actual budget tracker',70,'Use a spreadsheet for your capstone or a real project.',
   ['List cost lines with planned amounts.','Add actuals and a variance column.','Add a contingency line and a running total.'])
 ]},
 {id:'p3s2',label:'Session 2 – Resource and man-day estimation',items:[
  L('p3s2a','PM','Effort vs duration',30,'Effort is the work content, in person-days. Duration is elapsed calendar time.',
   ['Duration ≈ effort ÷ (people × availability). Two people at 50% availability deliver 1 person-day per day.','Adding people does not always shorten a task; coordination takes time.'],null),
  L('p3s2b','PM','Three-point estimation',35,'Give an optimistic, most likely and pessimistic estimate for each task.',
   ['A common weighted average is (optimistic + 4 × most likely + pessimistic) ÷ 6.','The spread between optimistic and pessimistic shows how uncertain the task is.'],
   R('Wikipedia – Three-point estimation','https://en.wikipedia.org/wiki/Three-point_estimation')),
  A('p3s2c','PM','Estimate man-days for a real task list',80,'Take 10 to 15 tasks from a project you know.',
   ['Give a three-point estimate for each in person-days.','Add team availability (leave, meetings, other work).','Convert total effort to calendar duration and add a buffer.','Later, record the actuals and compare.'])
 ]},
 {id:'p3s3',label:'Session 3 – UAT fundamentals',items:[
  L('p3s3a','PM','What user acceptance testing (UAT) is',30,'UAT is the final check where real users confirm the solution meets business needs before go-live.',
   ['Users test business scenarios, not technical details.','The sign-off is the formal acceptance of the deliverable.'],
   R('Coursera – What is UAT','https://www.coursera.org/in/articles/what-is-user-acceptance-testing')),
  L('p3s3b','PM','Where UAT sits among test types',30,'Unit, integration, system and acceptance testing check different things.',
   ['Acceptance testing is closest to the business; it comes after the technical tests.'],
   R('Atlassian – Types of software testing','https://www.atlassian.com/continuous-delivery/software-testing/types-of-software-testing')),
  L('p3s3c','PM','UAT plans, entry and exit criteria',35,'A UAT plan says who tests what, when, in which environment, and what counts as done.',
   ['Entry criteria: build deployed, test data ready, testers briefed.','Exit criteria: agreed pass rate, no open critical defects, sign-off recorded.','Derive test cases from your acceptance criteria so every requirement is covered.'],null),
  A('p3s3d','PM','Write a UAT plan and 8 test scripts',80,'Base them on your user stories and acceptance criteria.',
   ['Write entry and exit criteria.','Write 8 scripts: steps, expected result, linked requirement ID.','Add a column to your tracker for UAT result.'])
 ]},
 {id:'p3s4',label:'Session 4 – Coordinating UAT',items:[
  L('p3s4a','PM','Defect severity vs priority',25,'Severity is how bad the defect is. Priority is how soon it should be fixed.',
   ['A cosmetic defect on the home page can be low severity but high priority.'],null),
  A('p3s4b','PM','Shadow a UAT session',60,'Attend a real UAT session if you can. Observe how testers, the BA and developers interact.',
   ['Note how defects are logged and triaged.','Note what blocked testers (access, data, unclear steps).']),
  A('p3s4c','PM','Create a defect log and sign-off form',60,'Make templates you can reuse.',
   ['Defect log: ID, description, steps, severity, priority, owner, status.','Sign-off form: scope tested, results, open issues accepted, approver and date.'])
 ]},
 {id:'p3s5',label:'Session 5 – Strategic execution',items:[
  L('p3s5a','PM','Benefits and business cases',30,'A business case explains why the investment is worth it. Benefits are what you check after delivery.',
   ['Tie every benefit to a measure and an owner.'],null),
  L('p3s5b','PM','Closing and lessons learned',30,'Closing confirms acceptance, hands over, releases resources and captures lessons.',
   ['Record what to repeat and what to change, with an owner for each action.'],null),
  A('p3s5c','PM','Write a lessons-learned report',60,'Use a recent project or your capstone.',
   ['List what went well, what did not, and root causes.','Write three recommendations.']),
  A('p3s5d','PM','Build a weighted decision matrix',60,'Compare options (for example, two tools) against weighted criteria.',
   ['List 5 criteria and give each a weight.','Score each option and calculate totals.','Write a short recommendation with risks.'])
 ]},
 {id:'p3s6',label:'Session 6 – Capstone: plan',items:[
  A('p3s6a','PM','Choose a real or realistic capstone project',45,'Small enough to finish in a few weeks.',
   ['Write the business need and success measures.','Get a sponsor or reviewer if possible.']),
  A('p3s6b','BA','Capstone requirements, user stories and tracker',120,'Elicit and document requirements properly.',
   ['Run at least two elicitation conversations.','Write stories with acceptance criteria.','Fill your requirement-to-deliverable tracker.']),
  A('p3s6c','PM','Capstone schedule, budget and risks',60,'Reuse your templates.',
   ['Schedule with milestones and RACI.','Budget and man-day estimate.','RAID log.'])
 ]},
 {id:'p3s7',label:'Session 7 – Capstone: execute and test',items:[
  A('p3s7a','PM','Run the project and report status',120,'Work the plan for real, or simulate one iteration.',
   ['Track tasks on your board.','Send a weekly status report.','Handle at least one change request.']),
  A('p3s7b','PM','Run a UAT round',90,'Use your UAT plan and scripts.',
   ['Brief testers, collect results and log defects.','Record the sign-off.'])
 ]},
 {id:'p3s8',label:'Session 8 – Capstone: close and package',items:[
  A('p3s8a','PM','Close the capstone and write lessons learned',60,'Confirm acceptance and review.',[]),
  A('p3s8b','PM','Package your portfolio',120,'Turn the capstone into something you can show.',
   ['One folder with every artifact, redacted if it uses real company data.','A one-page summary: problem, approach, result.'])
 ]},
 {id:'p3s9',label:'Session 9 – Plan your next certification',items:[
  L('p3s9a','BA','Entry-level BA: the IIBA ECBA',25,'The ECBA is IIBA’s entry certificate. IIBA lists no experience or training-hour requirement. The exam is paid and taken online with a proctor.',
   ['Compare the ECBA exam price with your budget; IIBA was listing a discount through 31 Dec 2026.','The free BA courses in this roadmap are good preparation.'],
   R('IIBA – ECBA','https://www.iiba.org/business-analysis-certifications/ecba/')),
  L('p3s9b','PM','Entry-level PM: PMI CAPM',25,'PMI lists a high school diploma and 23 contact hours of project management education for CAPM, aimed at people with 0–3 years of experience.',
   ['PMI states its Project Management Basics course meets the education requirement; check the page for current fees and rules.'],
   R('PMI – CAPM','https://www.pmi.org/certifications/become-a-project-manager/capm')),
  A('p3s9c','PM','Decide your next 12 months',45,'Choose what to pursue next, and when.',
   ['Pick one certification or skill and set a target month.','Decide who could sponsor the cost.'])
 ]}
]}
];
const CERTS=[
{id:'c-ibm',track:'PM',name:'Project Management Fundamentals',by:'IBM SkillsBuild (with IPMA)',kind:'free',price:'Free',cred:'Digital badge on Credly',time:'Several hours, self-paced',
 url:'https://www.credly.com/org/ibm-skillsbuild/badge/project-management-fundamentals',
 desc:'Foundational course on the project life cycle and the PM role, designed with the International Project Management Association. Free SkillsBuild account; pass the final assessment with 80% or higher to earn the badge.'},
{id:'c-goskills',track:'PM',name:'Project Management Basics',by:'GoSkills',kind:'trial',price:'7-day free trial',cred:'CPD-accredited certificate (price not listed)',time:'About 7.5 hours, 14 lessons',
 url:'https://www.goskills.com/course/project-management-basics',
 desc:'Beginner course on lifecycle, scope, scheduling, budgeting, risk and control, based on the PMBOK Guide 7th edition. The page says it earns 7.5 PDUs toward PMI.',
 warn:'Access is through a GoSkills plan with a free trial. The course page does not state the certificate cost, so check before paying.'},
{id:'c-google',track:'PM',name:'Google Project Management Professional Certificate',by:'Google on Coursera',kind:'trial',price:'7-day free trial; financial aid available',cred:'Shareable certificate',time:'About 6 months at 10 hrs/week, 7 courses',
 url:'https://www.coursera.org/professional-certificates/google-project-management',
 desc:'A well-known entry-level PM program covering Waterfall and Agile, with hands-on artifacts. Beginner level, no experience needed.',
 warn:'Coursera lists $49/month in the US and Canada after the trial. Apply for financial aid or look for an audit option when you enrol; I could not confirm free auditing from the page.'},
{id:'c-gl',track:'PM',name:'Project Management (free course)',by:'Great Learning Academy',kind:'audit',price:'Free course; certificate has a fee',cred:'Certificate of completion (paid)',time:'About 2.25 hours',
 url:'https://www.mygreatlearning.com/academy/learn-for-free/courses/project-management',
 desc:'Short beginner course on lifecycle, WBS, risk, the triple constraint, Waterfall, Agile and Scrum, with a Jira section.'},
{id:'c-alison',track:'PM',name:'Diploma in Project Management',by:'Alison',kind:'audit',price:'Free to study; certificate has a fee',cred:'CPD-accredited certificate or diploma (fee)',time:'6 to 10 hours',
 url:'https://alison.com/course/diploma-project-management-in-practice',
 desc:'Beginner course covering initiation, planning, monitoring, risk, closure, plus agile and lean. The page does not list the certificate price.'},
{id:'c-atl',track:'Agile',name:'Jira Work Management learning path',by:'Atlassian',kind:'free',price:'Free',cred:'Atlassian badge',time:'About 90 minutes (3 × 30 min)',
 url:'https://community.atlassian.com/forums/New-to-Jira-articles/New-Free-Jira-Work-Management-training-from-Atlassian/ba-p/2432579',
 desc:'Three short on-demand courses and a final assessment. Useful if your team uses Jira.',
 warn:'The source post is undated and appears to be from around 2023. Check the Atlassian learning catalog if the link has moved.'},
{id:'c-scrum',track:'Agile',name:'Open Assessments (Scrum Open, Product Owner Open and more)',by:'Scrum.org',kind:'free',price:'Free',cred:'None. Self-check only',time:'Short, self-paced',
 url:'https://www.scrum.org/open-assessments',
 desc:'Free practice assessments for Scrum, Product Owner, Scrum with Kanban and others. Scrum.org says they do not include certification and are easier than its paid assessments.'},
{id:'c-capm',track:'PM',name:'CAPM – Certified Associate in Project Management',by:'PMI',kind:'paid',price:'Paid exam (check PMI for the current fee)',cred:'PMI certification',time:'Exam; needs 23 contact hours of PM education',
 url:'https://www.pmi.org/certifications/become-a-project-manager/capm',
 desc:'PMI’s entry-level credential. PMI lists a high school diploma and 23 contact hours of PM education, and says it suits people with 0 to 3 years of experience.',
 warn:'I could not read the fee or detailed rules from the page, so confirm them on PMI’s site.'},
{id:'c-su1',track:'BA',name:'Introduction to Business Analysis',by:'SkillUP (Simplilearn)',kind:'free',price:'Free',cred:'Free completion certificate with verification code',time:'About 2 hours, 90-day access',
 url:'https://www.simplilearn.com/introduction-to-business-analysis-free-course-skillup',
 desc:'For complete beginners: BA roles and responsibilities, core knowledge areas, Excel for BA, and how BAs differ from data analysts.'},
{id:'c-su2',track:'BA',name:'Business Analysis Basics (CBAP basics)',by:'SkillUP (Simplilearn)',kind:'free',price:'Free',cred:'Free completion certificate',time:'About 5 hours, 90-day access',
 url:'https://www.simplilearn.com/cbap-basics-skillup',
 desc:'Walks through the BABOK v3 knowledge areas: planning, elicitation, requirements life cycle, strategy analysis, design definition and solution evaluation.'},
{id:'c-alba',track:'BA',name:'Business Analysis Fundamentals',by:'Alison',kind:'audit',price:'Free to study; certificate has a fee',cred:'CPD-accredited certificate (fee)',time:'3 to 4 hours, beginner',
 url:'https://alison.com/course/business-analysis-fundamentals',
 desc:'Covers BA capabilities, research and analysis techniques, selecting techniques, and managing multiple stakeholders.'},
{id:'c-ibmba',track:'BA',name:'Introduction to Business Analysis',by:'IBM on Coursera',kind:'trial',price:'Free to enrol; certificate is paid',cred:'Paid certificate',time:'About 13 hours, 4 modules',
 url:'https://www.coursera.org/learn/introduction-to-business-analysis',
 desc:'Beginner course aligned to the BABOK Guide, covering requirements gathering, stakeholder engagement, gap analysis and Excel. It prepares you for the ECBA.',
 warn:'The page does not confirm a free audit option. Check at enrolment.'},
{id:'c-ecba',track:'BA',name:'ECBA – Entry Certificate in Business Analysis',by:'IIBA',kind:'paid',price:'Paid exam, about $395 list ($316 with a limited discount to 31 Dec 2026)',cred:'IIBA certificate',time:'Online proctored exam',
 url:'https://www.iiba.org/business-analysis-certifications/ecba/',
 desc:'IIBA’s entry-level credential. IIBA lists no experience requirement and no training hours to log, so it is accessible to beginners. Members pay less.',
 warn:'Prices change. Confirm the fee on IIBA’s page.'}
];

const HABITS=[
{id:'h-why',title:'Ask "why" on every scope change',why:'Most change requests are solutions in disguise. Asking why finds the real need and often shrinks the change.',
 tryit:'Try: "What problem does this solve, and what happens if we do not do it?" Write the answer on the change request.'},
{id:'h-track',title:'Keep a requirement-to-deliverable tracker',why:'When something changes, you can see which deliverables and tests are affected in seconds.',
 tryit:'Update it whenever a requirement or ticket changes. Five minutes at the end of the day is enough.'},
{id:'h-need',title:'Restate requests as needs',why:'Separating the need from the proposed solution keeps options open.',
 tryit:'Rewrite each request as: "The business needs ___ so that ___." Confirm it with the requester.'},
{id:'h-shadow',title:'Shadow a discovery or UAT session',why:'Watching experienced people elicit requirements or run UAT is the fastest way to learn what the textbooks leave out.',
 tryit:'Ask to sit in on one session this month. Take notes on the questions asked, not just the answers.'},
{id:'h-log',title:'Log assumptions and decisions',why:'Unwritten assumptions turn into surprises. A decision log stops the same debate happening twice.',
 tryit:'End each meeting by writing down decisions, assumptions and owners. Keep them in a RAID log.'},
{id:'h-status',title:'Send a short weekly status',why:'Regular, short updates build trust and surface problems early.',
 tryit:'Three lines: done, next, blocked. Add the one decision you need.'},
{id:'h-est',title:'Compare estimates to actuals',why:'Tracking how long things really take is how your estimates improve.',
 tryit:'Note your estimate before starting a task and the actual afterwards. Review monthly.'}
];

CERTS.push(
{id:'c-su-pm',track:'PM',name:'Project Management for Beginners',by:'SkillUP (Simplilearn)',kind:'free',price:'Free',cred:'Free completion certificate',time:'About 2 hours, 90-day access',
 url:'https://www.simplilearn.com/free-project-management-beginners-course-skillup',
 desc:'No prerequisites. Covers what project management is, planning, scope, risk and stakeholder management, and the difference between projects and programs.'},
{id:'c-su-scrum',track:'Agile',name:'Agile Scrum Foundations',by:'SkillUP (Simplilearn)',kind:'free',price:'Free',cred:'Free completion certificate',time:'About 2 hours (lessons total about 73 minutes), 90-day access',
 url:'https://www.simplilearn.com/free-agile-scrum-foundations-course-skillup',
 desc:'Beginner course on Scrum principles, sprint events, roles and artifacts, the INVEST checklist for user stories, technical debt, burn-down charts and scaling Scrum.'},
{id:'c-ibm-agile',track:'Agile',name:'Agile Explorer',by:'IBM SkillsBuild',kind:'free',price:'Free',cred:'Digital badge on Credly',time:'Hours (three modules), self-paced',
 url:'https://www.credly.com/org/ibm-skillsbuild/badge/agile-explorer',
 desc:'Three IBM modules on Agile values, principles and practices: A Taste of Agile, Agile Operations Fundamentals and Agile Program Fundamentals. Pass each module assessment with 80% or higher. Needs a free SkillsBuild account (adult learners use the adult link).'},
{id:'c-th-pm',track:'PM',name:'Learn Project Management Essentials (trail)',by:'Salesforce Trailhead',kind:'free',price:'Free (free Trailhead account)',cred:'Trailhead badge for each module',time:'About 1 hour 20 minutes, 2 modules',
 url:'https://trailhead.salesforce.com/content/learn/trails/learn-project-management-essentials',
 desc:'Two short modules on managing scope, schedule and risk and on putting project methodologies into practice. Trailhead describes itself as a free learning platform.'},
{id:'c-th-ba',track:'BA',name:'Get Started as a Salesforce Business Analyst (trail)',by:'Salesforce Trailhead',kind:'free',price:'Free (free Trailhead account)',cred:'Trailhead badge for each module',time:'About 2 hours 5 minutes, 7 modules',
 url:'https://trailhead.salesforce.com/content/learn/trails/get-started-as-a-salesforce-business-analyst',
 desc:'Covers what a business analyst does, essential BA skills, writing user stories, presenting to executives, process mapping and best practices.',
 warn:'Examples are Salesforce-specific. The badges show Salesforce BA knowledge rather than a general BA certification.'},
{id:'c-monday',track:'PM',name:'monday academy lessons and learning paths',by:'monday.com',kind:'free',price:'Lessons and learning paths are free',cred:'Badges for lessons, super badges for learning paths',time:'Self-paced',
 url:'https://monday.com/academy',
 desc:'Free, on-demand training for the monday.com work management tool, useful if you are comparing or using PM tools.',
 warn:'This is tool training. The page I checked does not say what the separate monday.com certification exams cost, so check before booking one.'}
);

/* number sessions per phase automatically so inserting a session never breaks numbering;
   task ids never change, so saved progress stays valid */
PHASES.forEach(function(p){p.sessions.forEach(function(s,i){s.num=i+1;s.title=String(s.label).replace(/^Session \d+\s*[\u2013-]\s*/,'');});});
