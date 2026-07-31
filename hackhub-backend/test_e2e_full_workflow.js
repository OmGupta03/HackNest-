const BASE_URL = 'http://localhost:5000/api';

async function runE2ETest() {
  console.log('🚀 Starting Full End-to-End Workflow Audit Test...\n');

  const createClient = () => {
    let cookie = '';

    const request = async (url, options = {}) => {
      const headers = options.headers || {};
      if (cookie) {
        headers['Cookie'] = cookie;
      }
      headers['Content-Type'] = 'application/json';

      const response = await fetch(`${BASE_URL}${url}`, {
        ...options,
        headers,
      });

      const setCookie = response.headers.get('set-cookie');
      if (setCookie) {
        cookie = setCookie.split(';')[0];
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${data.message || JSON.stringify(data)}`);
      }
      return data;
    };

    return {
      post: (url, body) => request(url, { method: 'POST', body: JSON.stringify(body) }),
      get: (url) => request(url, { method: 'GET' }),
    };
  };

  const timeSuffix = Date.now();

  try {
    // -------------------------------------------------------------
    // STAGE 1: ORGANIZER WORKFLOW
    // -------------------------------------------------------------
    console.log('--- STAGE 1: ORGANIZER WORKFLOW ---');
    const orgClient = createClient();
    const orgEmail = `org_audit_${timeSuffix}@example.com`;
    
    console.log(`1.1 Creating Organizer account (${orgEmail})...`);
    const signupOrgRes = await orgClient.post('/auth/signup', {
      name: 'Audit Organizer',
      email: orgEmail,
      password: 'password123',
      role: 'organizer',
    });
    console.log('✅ Organizer registered successfully:', signupOrgRes.user.email);

    console.log('1.2 Creating Hackathon with Custom Criteria...');
    const now = new Date();
    const startDate = new Date(now.getTime() + 86400000).toISOString();
    const endDate = new Date(now.getTime() + 7 * 86400000).toISOString();
    const deadline = new Date(now.getTime() + 3 * 86400000).toISOString();

    const hackathonPayload = {
      title: `End-to-End Audit Hackathon ${timeSuffix}`,
      description: 'Comprehensive test event for auditing end-to-end platform functionality.',
      theme: 'Artificial Intelligence',
      mode: 'online',
      startDate,
      endDate,
      registrationDeadline: deadline,
      prizePool: '$10,000',
      maxTeamSize: 4,
      judgingCriteria: [
        { name: 'Innovation', maxMarks: 30 },
        { name: 'Technical Execution', maxMarks: 30 },
        { name: 'UI/UX Polish', maxMarks: 20 },
        { name: 'Presentation', maxMarks: 20 },
      ],
      status: 'ongoing',
    };

    const createHackRes = await orgClient.post('/hackathons', hackathonPayload);
    const hackathonId = createHackRes.hackathon._id;
    console.log('✅ Hackathon created successfully. ID:', hackathonId);

    // -------------------------------------------------------------
    // STAGE 2: PARTICIPANT WORKFLOW
    // -------------------------------------------------------------
    console.log('\n--- STAGE 2: PARTICIPANT WORKFLOW ---');
    const partClient = createClient();
    const partEmail = `participant_audit_${timeSuffix}@example.com`;

    console.log(`2.1 Creating Participant account (${partEmail})...`);
    const signupPartRes = await partClient.post('/auth/signup', {
      name: 'Audit Builder',
      email: partEmail,
      password: 'password123',
      role: 'participant',
    });
    console.log('✅ Participant registered successfully:', signupPartRes.user.email);

    console.log('2.2 Creating Team workspace...');
    const createTeamRes = await partClient.post('/teams', {
      name: 'Audit Innovators Team',
      hackathonId,
    });
    const teamId = createTeamRes.team._id;
    console.log('✅ Team created successfully. ID:', teamId);

    console.log('2.3 Registering Team for Hackathon...');
    const registerRes = await partClient.post('/registrations', {
      hackathonId,
      teamId,
      leaderName: 'Audit Builder',
      leaderAge: 24,
      leaderEmail: partEmail,
      teamName: 'Audit Innovators Team',
      memberCount: 1,
      extraMembers: [],
    });
    console.log('✅ Registration submitted successfully. Status:', registerRes.registration.status);

    console.log('2.4 Submitting Project Repository & Links...');
    const submissionPayload = {
      teamId,
      hackathonId,
      projectName: 'AuditBot AI Agent System',
      problemStatement: 'Manual auditing of multi-role web platforms is error-prone.',
      solutionDescription: 'Autonomous AI agent platform that performs end-to-end verification across roles.',
      githubRepo: 'https://github.com/audit/auditbot-ai',
      liveDemoUrl: 'https://auditbot-ai.demo',
      techStack: ['React', 'Node.js', 'MongoDB', 'Python', 'TailwindCSS'],
      demoVideoLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    };

    const submitRes = await partClient.post('/submissions', submissionPayload);
    const submissionId = submitRes.submission._id;
    console.log('✅ Project submitted successfully. ID:', submissionId);

    // -------------------------------------------------------------
    // STAGE 3: JUDGE WORKFLOW
    // -------------------------------------------------------------
    console.log('\n--- STAGE 3: JUDGE WORKFLOW ---');
    const judgeClient = createClient();
    const judgeEmail = `judge_audit_${timeSuffix}@example.com`;

    console.log(`3.1 Creating Judge account (${judgeEmail})...`);
    const signupJudgeRes = await judgeClient.post('/auth/signup', {
      name: 'Dr. Audit Judge',
      email: judgeEmail,
      password: 'password123',
      role: 'judge',
    });
    console.log('✅ Judge registered successfully:', signupJudgeRes.user.email);

    console.log('3.2 Fetching assigned workload & created hackathons...');
    const assignedRes = await judgeClient.get('/reviews/assigned');
    console.log(`✅ Judge assigned endpoint returned ${assignedRes.count} submission(s) and ${assignedRes.hackathons.length} hackathon(s).`);

    const targetSub = assignedRes.submissions.find((s) => s._id === submissionId);
    if (!targetSub) {
      throw new Error(`CRITICAL: Submitted project ${submissionId} not found in Judge workload!`);
    }
    console.log('✅ Found submitted project in Judge workload:', targetSub.projectName);

    console.log('3.3 Scoring submission criterion-by-criterion...');
    const evaluationScores = [
      { criterion: 'Innovation', marks: 28 },
      { criterion: 'Technical Execution', marks: 29 },
      { criterion: 'UI/UX Polish', marks: 19 },
      { criterion: 'Presentation', marks: 18 },
    ];

    const reviewRes = await judgeClient.post('/reviews', {
      submissionId,
      scores: evaluationScores,
      comments: 'Exceptional architectural design and flawless end-to-end execution!',
      isDraft: false,
    });
    console.log('✅ Review locked & submitted. Message:', reviewRes.message);

    console.log('3.4 Inspecting Live Standings (Pre-publishing preview)...');
    const previewLeaderboardRes = await judgeClient.get(`/leaderboard/${hackathonId}`);
    console.log('✅ Live standings calculated average score:', previewLeaderboardRes.leaderboard[0].averageScore, 'pts');

    console.log('3.5 Declaring 1st Place Winner (Judge Panel)...');
    const winnerPayload = [
      {
        place: 1,
        teamId,
        teamName: 'Audit Innovators Team',
        projectName: 'AuditBot AI Agent System',
        prize: '$10,000 First Place Prize',
      },
    ];

    const publishWinnersRes = await judgeClient.post(`/reviews/hackathon/${hackathonId}/winners`, {
      winners: winnerPayload,
    });
    console.log('✅ Winners published by Judge Panel:', publishWinnersRes.message);

    // -------------------------------------------------------------
    // STAGE 4: PUBLIC LEADERBOARD & FINAL VERIFICATION
    // -------------------------------------------------------------
    console.log('\n--- STAGE 4: PUBLIC LEADERBOARD VERIFICATION ---');
    const publicRes = await fetch(`${BASE_URL}/leaderboard/${hackathonId}`);
    const publicLeaderboardRes = await publicRes.json();
    console.log('✅ Public leaderboard is LIVE!');
    console.log('🏆 1st Rank:', publicLeaderboardRes.leaderboard[0].teamName, '| Project:', publicLeaderboardRes.leaderboard[0].projectName, '| Score:', publicLeaderboardRes.leaderboard[0].averageScore, 'pts');

    console.log('\n🎉 ALL STAGES PASSED SUCCESSFULLY! The end-to-end workflow is 100% operational.');
  } catch (err) {
    console.error('\n❌ E2E TEST FAILED AT STEP:', err.message);
    process.exit(1);
  }
}

runE2ETest();
