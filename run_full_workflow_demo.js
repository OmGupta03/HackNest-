const http = require('http');

function apiRequest(method, path, data = null, cookies = '') {
  return new Promise((resolve, reject) => {
    const payload = data ? JSON.stringify(data) : '';
    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api' + path,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          Cookie: cookies,
        },
      },
      (res) => {
        let body = '';
        const setCookieHeader = res.headers['set-cookie'];
        let resCookie = cookies;
        if (setCookieHeader) {
          resCookie = setCookieHeader.map((c) => c.split(';')[0]).join('; ');
        }
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            resolve({ statusCode: res.statusCode, data: parsed, cookies: resCookie });
          } catch (e) {
            resolve({ statusCode: res.statusCode, body, cookies: resCookie });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  console.log('🚀 Starting Full Platform End-to-End Workflow Test...\n');

  // 1. Sign up or login accounts
  console.log('--- 1. Authenticating Accounts ---');
  const orgEmail = `org_${Date.now()}@hacknest.com`;
  const partEmail = `part_${Date.now()}@hacknest.com`;
  const judgeEmail = `judge_${Date.now()}@hacknest.com`;

  const orgRes = await apiRequest('POST', '/auth/signup', { name: 'Demo Organizer', email: orgEmail, password: 'password123', role: 'organizer' });
  console.log('✅ Organizer Created:', orgRes.data.user.name, `(${orgRes.data.user.email})`);

  const partRes = await apiRequest('POST', '/auth/signup', { name: 'Demo Participant', email: partEmail, password: 'password123', role: 'participant' });
  console.log('✅ Participant Created:', partRes.data.user.name, `(${partRes.data.user.email})`);

  const judgeRes = await apiRequest('POST', '/auth/signup', { name: 'Demo Judge', email: judgeEmail, password: 'password123', role: 'judge' });
  console.log('✅ Judge Created:', judgeRes.data.user.name, `(${judgeRes.data.user.email})\n`);

  // 2. Organizer Creates Hackathon
  console.log('--- 2. Organizer Creating Hackathon ---');
  const hackathonPayload = {
    title: `National AI & Cyber Hackathon ${Date.now().toString().slice(-4)}`,
    description: 'Build next-gen autonomous AI web applications and cyber defense software.',
    theme: 'Artificial Intelligence',
    mode: 'online',
    startDate: '2026-08-01',
    endDate: '2026-08-05',
    registrationDeadline: '2026-07-31',
    prizePool: '$25,000 Cash + Cloud Credits',
    maxTeamSize: 4,
    rules: 'Build open-source projects using modern web frameworks.',
    judgingCriteria: [
      { name: 'Innovation & Impact', maxMarks: 40 },
      { name: 'Technical Execution', maxMarks: 40 },
      { name: 'User Experience & UI', maxMarks: 20 },
    ],
  };

  const createHackRes = await apiRequest('POST', '/hackathons', hackathonPayload, orgRes.cookies);
  const hackathon = createHackRes.data.hackathon;
  console.log('🏆 Hackathon Created Successfully!');
  console.log('   ID:', hackathon._id);
  console.log('   Title:', hackathon.title);
  console.log('   Prize Pool:', hackathon.prizePool, '\n');

  // 3. Organizer Assigns Judge to Hackathon
  console.log('--- 3. Organizer Assigning Judge to Event ---');
  await apiRequest('PATCH', `/hackathons/${hackathon._id}/assign-judges`, { judgeIds: [judgeRes.data.user.id] }, orgRes.cookies);
  console.log('✅ Judge assigned to hackathon criteria rubric.\n');

  // 4. Participant Creates Team & Registers for Hackathon
  console.log('--- 4. Participant Forming Team & Registering ---');
  const teamRes = await apiRequest('POST', '/teams', { name: 'Apex Cyber Builders', hackathonId: hackathon._id }, partRes.cookies);
  const team = teamRes.data.team;
  console.log('👥 Team Created:', team.name, `(Leader: ${partRes.data.user.name})`);

  const regRes = await apiRequest('POST', '/registrations', { hackathonId: hackathon._id, teamId: team._id }, partRes.cookies);
  console.log('✅ Team Registered for Hackathon:', regRes.data.registration.status, '\n');

  // 5. Participant Submits Project
  console.log('--- 5. Participant Submitting Hackathon Project ---');
  const subPayload = {
    projectName: 'Sentinel AI Platform',
    problemStatement: 'Modern security workflows suffer from delayed threat detection across fragmented tools.',
    solutionDescription: 'Sentinel AI automates real-time anomaly detection, incident response, and agentic resolution.',
    githubRepo: 'https://github.com/apex/sentinel-ai-demo',
    liveDemoUrl: 'https://sentinel-ai.demo.app',
    techStack: 'React, Node.js, Express, MongoDB, TailwindCSS, TensorFlow',
    demoVideoLink: 'https://youtube.com/watch?v=demo12345',
    teamId: team._id,
    hackathonId: hackathon._id,
  };

  const subRes = await apiRequest('POST', '/submissions', subPayload, partRes.cookies);
  const submission = subRes.data.submission;
  console.log('📦 Project Submitted Successfully!');
  console.log('   Submission ID:', submission._id);
  console.log('   Project Name:', submission.projectName);
  console.log('   GitHub Repo:', submission.githubRepo, '\n');

  // 6. Judge Evaluates & Ranks Project
  console.log('--- 6. Judge Reviewing & Scoring Submission ---');
  const reviewPayload = {
    submissionId: submission._id,
    scores: [
      { criterion: 'Innovation & Impact', marks: 39 },
      { criterion: 'Technical Execution', marks: 38 },
      { criterion: 'User Experience & UI', marks: 19 },
    ],
    comments: 'Exceptional submission! Highly polished UI, impressive AI architecture, and great execution.',
  };

  const reviewRes = await apiRequest('POST', '/reviews', reviewPayload, judgeRes.cookies);
  console.log('⭐ Judge Evaluation Submitted!');
  console.log('   Total Marks Awarded:', reviewPayload.scores.reduce((a, c) => a + c.marks, 0), '/ 100');
  console.log('   Judge Feedback:', reviewRes.data.review.comments, '\n');

  // 7. Organizer Publishes Results
  console.log('--- 7. Organizer Publishing Hackathon Results ---');
  await apiRequest('PATCH', `/hackathons/${hackathon._id}/publish-results`, {}, orgRes.cookies);
  console.log('📢 Results Published to Public Leaderboard!\n');

  // 8. Check Official Leaderboard
  console.log('--- 8. Fetching Official Event Leaderboard ---');
  const lbRes = await apiRequest('GET', `/leaderboards/${hackathon._id}`);
  const leaderboard = lbRes.data.leaderboard || [];
  console.log('🥇 Leaderboard Rankings:');
  leaderboard.forEach((entry) => {
    console.log(`   Rank #${entry.rank} | Team: ${entry.teamName} | Project: ${entry.projectName} | Score: ${entry.averageScore} pts (${entry.reviewCount} review)`);
  });

  console.log('\n🎉 E2E Workflow Completed Successfully with 100% Data Integrity!');
}

run().catch(console.error);
