/* SyncUp prototype. Data lives in localStorage ("syncup_v1"). */
const K = 'syncup_v1',
  $ = (s) => document.querySelector(s),
  uid = () => Math.random().toString(36).slice(2, 9);
const D = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])
  );
const fmt = (t) =>
  new Date(t).toLocaleString([], {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
const hrs = (ms) => (ms / 36e5).toFixed(1) + 'h';
const ST = {
  todo: 'To do',
  doing: 'In progress',
  submitted: 'Awaiting review',
  verified: 'Verified',
  revision: 'Needs revision',
};
const SKILLS = [
  'coordination',
  'review',
  'content',
  'presentation',
  'interviews',
  'research',
  'documentation',
];
const LOGO =
  '<svg width="34" height="34" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#D95D7E"/><path d="M12 15a6 6 0 0 1 10-3l3 3M28 25a6 6 0 0 1-10 3l-3-3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="29" cy="14" r="2.5" fill="#FFF6EC"/><circle cx="11" cy="26" r="2.5" fill="#FFF6EC"/></svg>';

const SYNC_DESC =
  'SyncUp is a collaborative project-management platform designed to improve teamwork, accountability, contribution tracking, task distribution, and transparency. The platform allows teachers to monitor individual contributions to group projects.';
const SPACEX = {
  id: 'spacex',
  name: 'SpaceX — From Challenges to Success',
  type: 'case-study',
  cat: 'Case Study / Presentation',
  status: 'completed',
  reported: true,
  verified: false,
  estimate: 97,
  teamId: 'cs5-t3',
  deadline: '',
  desc: 'A case-study presentation examining how SpaceX overcame major challenges, setbacks, and difficulties to become a successful company.',
  topics: [
    'Company background',
    'Major challenges',
    'Business setbacks',
    'Technical challenges',
    'Recovery and growth',
    'SWOT analysis',
    'Design thinking',
    'Lessons learned',
    'Conclusion',
  ],
  members: ['aarya', 'sonakshi', 'aditya', 'yashit'],
  files: [],
};
const SEC = [
  ['A', '#DCEBFA', '#9CC3EC'],
  ['B', '#E6E0F8', '#B7A8E8'],
  ['C', '#FBDDE5', '#EE9DB5'],
  ['D', '#D9F2E6', '#8FD3B2'],
  ['E', '#FDE5D3', '#F3B48B'],
  ['F', '#EBD9F5', '#C597DD'],
  ['G', '#D3EEF9', '#8FCDE8'],
  ['H', '#FBF1CB', '#EBD47A'],
];
/* Hierarchy is data, not code: College > Department > Year > Section > Group > Team > Project. A new college is just another entry in S.colleges. */
function buildCollege() {
  const known = {
    'cs5-t1': ['Pavni', 'Yuvika', 'Aditi', 'Hina'],
    'cs5-t2': ['Pragya', 'Akshita', 'Khushbu'],
    'cs5-t4': ['Prateek', 'Harshal', 'Manan', 'Sahil'],
  };
  let g = 0;
  return {
    id: 'ncu',
    name: 'The NorthCap University',
    departments: [
      {
        id: 'cse',
        name: 'Computer Science and Engineering',
        years: [
          {
            id: 'y1',
            name: 'First Year',
            sections: SEC.map(([id, c1, c2]) => ({
              id,
              name: 'Section ' + id,
              c1,
              c2,
              groups: [1, 2].map(() => {
                g++;
                const gid = 'CS' + g;
                return {
                  id: gid,
                  name: gid,
                  teams: [1, 2, 3, 4, 5, 6].map((n) => {
                    const tid = gid.toLowerCase() + '-t' + n;
                    let members = (known[tid] || []).map((name) => ({ name })),
                      note = known[tid] ? '' : 'Member details pending';
                    if (tid === 'cs5-t2') note = 'Fourth member pending';
                    if (tid === 'cs5-t3') {
                      members = [
                        { name: 'Aarya', uid: 'aarya', role: 'Team Leader' },
                        { name: 'Sonakshi', uid: 'sonakshi' },
                        { name: 'Aditya', uid: 'aditya' },
                        { name: 'Yashit Soni', uid: 'yashit' },
                      ];
                      note = '';
                    }
                    return { id: tid, name: 'Team ' + n, members, note };
                  }),
                };
              }),
            })),
          },
        ],
      },
    ],
  };
}
const SYNC_ROWS = [
  ['aarya', 'Plan project scope and milestones', 'coordination', 2],
  ['aarya', 'Coordinate team meetings', 'coordination', 1],
  ['aarya', 'Allocate work among teammates', 'coordination', 2],
  ['aarya', 'Monitor weekly progress', 'coordination', 1],
  ['aarya', 'Review team content', 'review', 2],
  ['aarya', 'Prepare final presentation flow', 'presentation', 2],
  ['sonakshi', 'Design presentation slides', 'presentation', 3],
  ['sonakshi', 'Conduct student interviews', 'interviews', 2],
  ['sonakshi', 'Prepare visuals and charts', 'presentation', 2],
  ['sonakshi', 'Organize research findings', 'documentation', 2],
  ['aditya', 'Research collaboration challenges', 'research', 2],
  ['aditya', 'Conduct student interviews', 'interviews', 2],
  ['aditya', 'Analyze group-work problems', 'research', 3],
  ['aditya', 'Research tracking features', 'research', 2],
  ['aditya', 'Review user feedback', 'review', 2],
  ['aditya', 'Test website flows', 'review', 2],
  ['aditya', 'Support presentation preparation', 'presentation', 1],
  ['yashit', 'Research the project problem', 'research', 2],
  ['yashit', 'Prepare project content', 'content', 2],
  ['yashit', 'Conduct student interviews', 'interviews', 2],
  ['yashit', 'Identify team-work problems', 'research', 2],
  ['yashit', 'Write project documentation', 'documentation', 2],
  ['yashit', 'Support website development', 'content', 3],
  ['yashit', 'Analyze feature requirements', 'research', 2],
  ['yashit', 'Test website features', 'review', 2],
  ['yashit', 'Prepare presentation material', 'presentation', 2],
];
const SPACEX_ROWS = [
  ['aarya', 'Team coordination', 'coordination', 2],
  ['aarya', 'Topic distribution', 'coordination', 1],
  ['aarya', 'Project review', 'review', 2],
  ['aarya', 'Presentation organization', 'presentation', 2],
  ['sonakshi', 'Presentation slides', 'presentation', 3],
  ['sonakshi', 'Visual design', 'presentation', 2],
  ['sonakshi', 'Research compilation', 'documentation', 2],
  ['sonakshi', 'Presenting', 'presentation', 2],
  ['aditya', 'SpaceX research', 'research', 2],
  ['aditya', 'Technical challenges analysis', 'research', 3],
  ['aditya', 'Business challenges analysis', 'research', 2],
  ['aditya', 'Presentation preparation', 'presentation', 2],
  ['yashit', 'Research', 'research', 2],
  ['yashit', 'Case-study content', 'content', 2],
  ['yashit', 'Documentation', 'documentation', 2],
  ['yashit', 'SWOT analysis', 'research', 2],
  ['yashit', 'Presentation preparation', 'presentation', 2],
];
/* Demo task records: completed by student (done:true) and submitted, never verified. Real verification only happens through the teacher. */
const mkTasks = (pid, pre, rows, dl) =>
  rows.map(([a, title, skill, diff], i) => ({
    id: pre + (i + 1),
    pid,
    title,
    assignee: a,
    diff,
    skill,
    deadline: dl,
    status: 'submitted',
    done: true,
    demo: true,
    feedback: '',
  }));
const syncTasks = () => mkTasks('syncup', 'sy-', SYNC_ROWS, '2026-10-26'),
  spacexTasks = () => mkTasks('spacex', 'sx-', SPACEX_ROWS, '');
const SAMPLE_HOURS = () => ({
  syncup: {
    aarya: {
      h: 4,
      tasks: 'planning, coordination, content review',
      desc: 'Sample planning and review sessions',
    },
    sonakshi: {
      h: 7,
      tasks: 'slides, interviews, visuals',
      desc: 'Sample design and interview sessions',
    },
    aditya: {
      h: 8,
      tasks: 'research, interviews, testing',
      desc: 'Sample research and testing sessions',
    },
    yashit: {
      h: 9,
      tasks: 'research, content, documentation, development support',
      desc: 'Sample research, writing and build sessions',
    },
  },
  spacex: {
    aarya: {
      h: 7,
      tasks: 'coordination, topic distribution, review',
      desc: 'Sample coordination sessions',
    },
    sonakshi: {
      h: 7,
      tasks: 'slides, visuals, presenting',
      desc: 'Sample slide-design sessions',
    },
    aditya: {
      h: 8,
      tasks: 'SpaceX research, challenges analysis',
      desc: 'Sample research sessions',
    },
    yashit: {
      h: 8,
      tasks: 'case-study content, documentation, SWOT',
      desc: 'Sample writing and analysis sessions',
    },
  },
});
const SAMPLE_GRADES = () => {
  const g = {};
  ['aarya', 'sonakshi', 'aditya', 'yashit'].forEach(
    (u) =>
      (g['spacex|' + u] = {
        grade: '9/10',
        state: 'sample',
        remarks: 'Sample grade for demonstration only. Not an awarded mark.',
        by: 't1',
        at: 0,
      })
  );
  return g;
};
const DESCS = {
  syncup: {
    aarya: 'planning, coordination and content review for SyncUp',
    sonakshi: 'slide design, interviews and visuals for SyncUp',
    aditya: 'research, interviews, feedback review and testing for SyncUp',
    yashit:
      'research, content, interviews, documentation and development support for SyncUp',
  },
  spacex: {
    aarya:
      'topic distribution, coordination and review for the SpaceX case study',
    sonakshi: 'slide design and presenting for the SpaceX case study',
    aditya: 'research on SpaceX technical and business challenges',
    yashit: 'case-study content, documentation and the SWOT analysis',
  },
};
function demoEv(ts) {
  const ev = [];
  ['syncup', 'spacex'].forEach((pid) =>
    ['aarya', 'sonakshi', 'aditya', 'yashit'].forEach((u) => {
      const t = ts.find((x) => x.pid === pid && x.assignee === u);
      if (t)
        ev.push({
          id: 'demo-' + pid + '-' + u,
          tid: t.id,
          uid: u,
          title: 'DEMO: ' + U0(u) + ' work summary',
          kind: 'Work description',
          text: 'Sample description (no real file): ' + DESCS[pid][u] + '.',
          url: '',
          img: '',
          file: '',
          mime: '',
          data: '',
          at: 0,
          sim: false,
          demo: true,
          review: 'pending',
        });
    })
  );
  return ev;
}
const U0 = (u) =>
  ({
    aarya: 'Aarya',
    sonakshi: 'Sonakshi',
    aditya: 'Aditya',
    yashit: 'Yashit Soni',
  }[u]);
const VER = 5,
  OLD_PROJECT = 'p1',
  OLD_USERS = ['s1', 's2', 's3', 's4'];
function seed() {
  const mk = (id, name, title, skills, resp) => ({
    id,
    name,
    role: 'student',
    title,
    skills,
    resp,
  });
  const users = [
    {
      id: 't1',
      name: 'Mr. Satnam Singh',
      role: 'teacher',
      title: 'Teacher',
      skills: [],
    },
    mk(
      'aarya',
      'Aarya',
      'Team Leader',
      ['coordination', 'review', 'content', 'presentation'],
      [
        'Team coordination',
        'Content support',
        'Reviewing work',
        'Presentation support',
      ]
    ),
    mk(
      'sonakshi',
      'Sonakshi',
      'Team member',
      ['presentation', 'interviews'],
      ['Presentations', 'Interviews']
    ),
    mk(
      'aditya',
      'Aditya',
      'Team member',
      ['interviews', 'research'],
      ['Research', 'Interviews']
    ),
    mk(
      'yashit',
      'Yashit Soni',
      'Team member',
      ['content', 'interviews', 'research', 'documentation'],
      ['Content creation', 'Research', 'Interviews', 'Documentation']
    ),
  ];
  let n = 0;
  const T = (assignee, title, skill, diff, dl) => ({
    id: 'k' + ++n,
    pid: 'syncup',
    title,
    assignee,
    diff,
    skill,
    deadline: '2026-10-26',
    status: 'todo',
    feedback: '',
  });
  const tasks = [...syncTasks(), ...spacexTasks()];
  return {
    ver: VER,
    me: null,
    users,
    projects: [
      {
        id: 'syncup',
        name: 'SyncUp — Making Teamwork Work Better',
        type: 'software',
        deadline: '2026-10-26',
        deadlineLabel: '26 October 2026',
        status: 'ongoing',
        teamId: 'cs5-t3',
        estimate: 96,
        cat: 'Software / Design Thinking',
        desc: SYNC_DESC,
        members: ['aarya', 'sonakshi', 'aditya', 'yashit'],
        files: [],
      },
      SPACEX,
    ],
    tasks,
    evidence: demoEv(tasks),
    sessions: [],
    activity: [],
    timer: null,
    demoSeeded: true,
    grades: SAMPLE_GRADES(),
    sampleHours: SAMPLE_HOURS(),
    colleges: [buildCollege()],
    sample: {
      analytics: [
        { name: 'Yashit Soni', pct: 99, h: 6 },
        { name: 'Aarya', pct: 99, h: 5 },
        { name: 'Sonakshi', pct: 99, h: 7 },
        { name: 'Aditya', pct: 99, h: 6 },
      ],
    },
  };
}
/* Versioned load: old v1 demo data is backed up, the fictional robot project is removed, user-created data is kept. */
function load() {
  const raw = localStorage.getItem(K);
  let d = null;
  try {
    d = raw ? JSON.parse(raw) : null;
  } catch (e) {
    d = null;
  }
  if (raw && !d) {
    try {
      localStorage.setItem(K + '_corrupt_backup', raw);
    } catch (e) {}
  }
  if (!d || !Array.isArray(d.users) || !Array.isArray(d.projects))
    return seed();
  if (d.ver === VER) return d;
  try {
    localStorage.setItem(
      K + '_backup_before_v' + VER + '_' + (d.ver || 1),
      raw
    );
  } catch (e) {}
  if ((d.ver || 1) < 2) d = migrate(d);
  if ((d.ver || 1) < 3) d = migrate3(d);
  if ((d.ver || 1) < 4) d = migrate4(d);
  return migrate5(d);
}
function migrate(d) {
  const base = seed(),
    old = d.projects.find(
      (p) => p.id === OLD_PROJECT && /obstacle/i.test(p.name || '')
    );
  const goneU = new Set(
    (d.users || [])
      .filter(
        (u) =>
          OLD_USERS.includes(u.id) &&
          /^(Aarav|Diya|Kabir|Isha)/.test(u.name || '')
      )
      .map((u) => u.id)
  );
  const goneT = new Set(
    (d.tasks || []).filter((t) => old && t.pid === OLD_PROJECT).map((t) => t.id)
  );
  const titles = (d.tasks || [])
    .filter((t) => goneT.has(t.id))
    .map((t) => t.title);
  d.projects = d.projects.filter((p) => p !== old);
  d.tasks = (d.tasks || []).filter((t) => !goneT.has(t.id));
  d.evidence = (d.evidence || []).filter((e) => !goneT.has(e.tid));
  d.sessions = (d.sessions || []).filter((x) => !goneT.has(x.tid));
  d.activity = (d.activity || []).filter(
    (a) =>
      !goneU.has(a.uid) &&
      !titles.some((t) => String(a.text).includes('"' + t + '"'))
  );
  d.users = d.users.filter((u) => !goneU.has(u.id));
  d.projects.forEach((p) => {
    p.members = (p.members || []).filter((m) => !goneU.has(m));
  });
  d.tasks.forEach((t) => {
    if (goneU.has(t.assignee))
      t.assignee = d.projects.find((p) => p.id === t.pid)?.members[0] || '';
  });
  if (d.timer && (goneT.has(d.timer.tid) || goneU.has(d.timer.uid)))
    d.timer = null;
  if (goneU.has(d.me)) d.me = null;
  const t1 = d.users.find((u) => u.id === 't1');
  if (t1 && t1.name === 'Dr. Meera Nair') t1.name = 'Demo Teacher';
  base.users.forEach((u) => {
    if (!d.users.some((x) => x.id === u.id)) d.users.push(u);
  });
  if (!d.projects.some((p) => p.id === 'syncup')) {
    d.projects.unshift(base.projects[0]);
    d.tasks.push(...base.tasks);
  }
  d.ver = 2;
  return d;
}
/* Demo data: submitted tasks and placeholder evidence, tagged demo:true. Nothing is verified until the teacher verifies it. */
function demoSeed(ts) {
  const ev = [];
  ts.filter((t) => t.pid === 'syncup').forEach((t, i) => {
    if (i % 7 === 6) {
      t.status = 'doing';
      return;
    }
    t.status = 'submitted';
    t.demo = true;
    ev.push({
      id: 'demo-' + t.id,
      tid: t.id,
      uid: t.assignee,
      title: 'DEMO: ' + t.title,
      kind: 'Work description',
      text: 'Demo placeholder submission. No real file and no real timestamp.',
      url: '',
      img: '',
      file: '',
      mime: '',
      data: '',
      at: 0,
      sim: false,
      demo: true,
      review: 'pending',
    });
  });
  return ev;
}
function migrate4(d) {
  d.colleges.forEach((c) => {
    if (c.name === 'NorthCap University (NCU)')
      c.name = 'The NorthCap University';
    c.departments.forEach((dp) =>
      dp.years.forEach((y) => {
        if (y.name === 'Year 1') y.name = 'First Year';
        y.sections.forEach((sc) =>
          sc.groups.forEach((g) =>
            g.teams.forEach((t) => {
              if (
                t.id === 'cs5-t1' &&
                t.members.map((m) => m.name).join() ===
                  'Pavni,Hina,Aditi,Yuvika'
              )
                t.members = ['Pavni', 'Yuvika', 'Aditi', 'Hina'].map(
                  (name) => ({ name })
                );
              t.members.forEach((m) => {
                if (m.name === 'Yashit Soni') m.name = 'Yashit';
              });
            })
          )
        );
      })
    );
  });
  d.users.forEach((u) => {
    if (u.id === 'yashit' && u.name === 'Yashit Soni') u.name = 'Yashit';
  });
  ((d.sample && d.sample.analytics) || []).forEach((a) => {
    if (a.name === 'Yashit Soni') a.name = 'Yashit';
  });
  const sp = d.projects.find((p) => p.id === 'syncup');
  if (sp) sp.estimate = 96;
  if (!d.demoSeeded) {
    d.demoSeeded = true;
    const st = d.tasks.filter((t) => t.pid === 'syncup');
    if (
      st.length &&
      st.every((t) => t.status === 'todo') &&
      !d.evidence.some((e) => st.some((t) => t.id === e.tid))
    )
      d.evidence.push(...demoSeed(d.tasks));
  }
  d.ver = 4;
  return d;
}
function migrate5(d) {
  const nm = 'Yashit Soni';
  d.users.forEach((u) => {
    if (u.id === 'yashit' && u.name === 'Yashit') u.name = nm;
  });
  d.colleges.forEach((c) =>
    c.departments.forEach((dp) =>
      dp.years.forEach((y) =>
        y.sections.forEach((sc) =>
          sc.groups.forEach((g) =>
            g.teams.forEach((t) =>
              t.members.forEach((m) => {
                if (m.uid === 'yashit' && m.name === 'Yashit') m.name = nm;
              })
            )
          )
        )
      )
    )
  );
  ((d.sample && d.sample.analytics) || []).forEach((a) => {
    if (a.name === 'Yashit') a.name = nm;
  });
  const sp = d.projects.find((p) => p.id === 'syncup'),
    sx = d.projects.find((p) => p.id === 'spacex');
  if (sp) {
    sp.deadlineLabel = '26 October 2026';
    sp.estimate = 96;
  }
  if (sx && sx.estimate === undefined) sx.estimate = 97;
  const old = d.tasks.filter((t) => /^k\d+$/.test(t.id) && t.pid === 'syncup');
  const touched =
    old.some(
      (t) => t.status === 'verified' || t.status === 'revision' || t.feedback
    ) ||
    d.sessions.some((x) => old.some((t) => t.id === x.tid)) ||
    d.evidence.some((e) => !e.demo && old.some((t) => t.id === e.tid));
  if (!touched && !d.tasks.some((t) => t.id === 'sy-1')) {
    const ids = new Set(old.map((t) => t.id));
    d.tasks = d.tasks.filter((t) => !ids.has(t.id));
    d.evidence = d.evidence.filter((e) => !ids.has(e.tid));
    d.activity = d.activity.filter(
      (a) => !old.some((t) => String(a.text).includes('"' + t.title + '"'))
    );
    d.tasks.push(...syncTasks());
  }
  if (sx && !d.tasks.some((t) => t.pid === 'spacex'))
    d.tasks.push(...spacexTasks());
  d.evidence = d.evidence.filter((e) => !/^demo-k\d+$/.test(e.id));
  demoEv(d.tasks).forEach((e) => {
    if (!d.evidence.some((x) => x.id === e.id)) d.evidence.push(e);
  });
  if (!d.sampleHours) d.sampleHours = SAMPLE_HOURS();
  d.grades = d.grades || {};
  Object.keys(d.grades).forEach((k) => {
    if (/^cs5-t3\|/.test(k)) {
      const nk = 'syncup|' + k.split('|')[1];
      if (!d.grades[nk])
        d.grades[nk] = Object.assign({ state: 'draft' }, d.grades[k]);
      delete d.grades[k];
    }
  });
  if (sx)
    ['aarya', 'sonakshi', 'aditya', 'yashit'].forEach((u) => {
      if (!d.grades['spacex|' + u])
        d.grades['spacex|' + u] = SAMPLE_GRADES()['spacex|' + u];
    });
  d.ver = 5;
  return d;
}
function migrate3(d) {
  const base = seed(),
    T3 = ['aarya', 'sonakshi', 'aditya', 'yashit'];
  d.users.forEach((u) => {
    if (u.id === 't1' && /Demo Teacher|Meera/.test(u.name))
      u.name = 'Mr. Satnam Singh';
    if (u.id === 'yashit' && u.name === 'Yashit') u.name = 'Yashit Soni';
    const b = base.users.find((x) => x.id === u.id);
    if (b && !u.resp) u.resp = b.resp;
  });
  base.users.forEach((u) => {
    if (!d.users.some((x) => x.id === u.id)) d.users.push(u);
  });
  if (!d.colleges) d.colleges = base.colleges;
  if (!d.sample) d.sample = base.sample;
  if (!d.grades) d.grades = {};
  d.projects.forEach((p) => {
    if (!p.status) p.status = 'ongoing';
    if (!p.files) p.files = [];
    if (p.teamId === undefined)
      p.teamId = (p.members || []).some((m) => T3.includes(m)) ? 'cs5-t3' : '';
  });
  const sp = d.projects.find((p) => p.id === 'syncup');
  if (sp) {
    Object.assign(sp, {
      teamId: 'cs5-t3',
      deadline: '2026-10-26',
      deadlineLabel: '26 October 2026',
      estimate: 96,
      cat: 'Software / Design Thinking',
      desc: SYNC_DESC,
    });
  }
  if (!d.projects.some((p) => p.id === 'spacex'))
    d.projects.push(base.projects.find((p) => p.id === 'spacex'));
  d.tasks.forEach((t) => {
    if (t.pid === 'syncup' && t.deadline > '2026-10-26')
      t.deadline = '2026-10-26';
  });
  d.evidence.forEach((e) => {
    if (!e.title) e.title = e.kind;
    if (!e.review) e.review = 'pending';
  });
  d.ver = 3;
  return d;
}
let S = load(),
  ui = {
    view: 'dashboard',
    pid: S.projects[0]?.id,
    rep: null,
    mine: true,
    nav: { lvl: 'org' },
  };
const save = () => {
  try {
    localStorage.setItem(K, JSON.stringify(S));
  } catch (e) {
    toast('Browser storage is full. Remove large evidence files.');
  }
};
const U = (id) => S.users.find((u) => u.id === id) || { name: 'Unknown' };
const P = () => {
  const v = vis();
  return v.find((p) => p.id === ui.pid) || v[0];
};
const TS = (pid) => S.tasks.filter((t) => t.pid === pid);
const me = () => U(S.me);
const log = (text, sim = false) =>
  S.activity.push({ at: Date.now(), uid: S.me, text, sim, pid: ui.pid });
function toast(m) {
  const t = $('#toast');
  t.textContent = m;
  t.classList.add('on');
  setTimeout(() => t.classList.remove('on'), 2200);
}
function stats(u, pid) {
  const ts = TS(pid).filter((t) => t.assignee === u),
    ids = ts.map((t) => t.id),
    n = ts.length,
    done = ts.filter(isDone).length,
    sub = ts.filter((t) => t.status === 'submitted').length,
    vn = ts.filter((t) => t.status === 'verified').length;
  return {
    ts,
    n,
    done,
    sub,
    verN: vn,
    pct: pct(vn, n),
    repPct: pct(done, n),
    ev: S.evidence.filter((e) => e.uid === u && ids.includes(e.tid)),
    ms: S.sessions
      .filter((x) => x.uid === u && ids.includes(x.tid))
      .reduce((a, x) => a + x.ms, 0),
    late: ts.filter((t) => !isDone(t) && t.deadline && t.deadline < D(0))
      .length,
  };
}
const bars = (rows) =>
  rows
    .map(
      ([l, v, c, k]) =>
        `<div>${esc(l)} <span class="mut">${
          c || v + '%'
        }</span><div class="bar"><i style="width:${Math.min(100, v)}%;${
          k ? 'background:' + k : ''
        }"></i></div></div>`
    )
    .join('');
const badge = (s) => `<span class="badge b-${s}">${ST[s]}</span>`;
const empty = (m) => `<p class="mut">${m}</p>`;
const isDone = (t) =>
    !!t.done || t.status === 'submitted' || t.status === 'verified',
  pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const sbadge = (t) => {
  const d = isDone(t);
  let h = d
    ? '<span class="badge b-verified">Completed by student</span>'
    : badge(t.status);
  if (t.status === 'submitted')
    h += ' <span class="badge b-submitted">Faculty review pending</span>';
  else if (t.status === 'verified')
    h += ' <span class="badge b-verified">Teacher verified</span>';
  else if (d) h += ' <span class="badge b-doing">Not submitted yet</span>';
  return h;
};
const rvStatus = (p) => {
  const ts = TS(p.id);
  if (!ts.length) return 'No tasks';
  if (ts.some((t) => t.status === 'submitted')) return 'Awaiting review';
  if (ts.every((t) => t.status === 'verified')) return 'Verified';
  if (ts.some((t) => t.status === 'revision')) return 'Revision requested';
  return 'No submissions';
};
const sampleH = (pid, u) =>
  (S.sampleHours && S.sampleHours[pid] && S.sampleHours[pid][u]) || null;
const donut = (v, label, color) =>
  `<div style="text-align:center"><div class="donut" style="background:conic-gradient(${color} ${
    v * 3.6
  }deg,#FBEBDB 0)"><span>${v}%</span></div><p class="mut">${label}</p></div>`;
function gradeText(g) {
  if (!g) return 'Not graded';
  return `${esc(g.grade || '—')} <span class="badge ${
    g.state === 'final' ? 'b-verified' : 'b-sim'
  }">${
    g.state === 'final'
      ? 'Finalized faculty evaluation'
      : g.state === 'sample'
      ? 'SAMPLE grade (demo)'
      : 'Draft feedback'
  }</span>${g.remarks ? ' · ' + esc(g.remarks) : ''}`;
}

/* ---------- Smart allocation ---------- */
function recommend(pid, skill, diff, skipTask) {
  const p = S.projects.find((x) => x.id === pid);
  return p.members
    .map((m) => {
      const u = U(m),
        match = u.skills.includes(skill),
        load = TS(pid)
          .filter(
            (t) =>
              t.assignee === m && t.status !== 'verified' && t.id !== skipTask
          )
          .reduce((a, t) => a + t.diff, 0);
      const score =
        (match ? 5 : 0) - load * 0.7 - (diff === 3 && !match ? 1 : 0);
      return {
        id: m,
        score,
        why: `${u.name}: ${
          match
            ? 'has the "' + skill + '" skill (+5)'
            : 'no "' + skill + '" skill (0)'
        }; open workload ${load} pts (−${(load * 0.7).toFixed(1)})${
          diff === 3 && !match ? '; hard task without matching skill (−1)' : ''
        } → score ${score.toFixed(1)}`,
      };
    })
    .sort((a, b) => b.score - a.score);
}

/* ---------- Views ---------- */
function landing() {
  return `<div class="hero"><div><div class="logo" style="justify-content:center">${LOGO}<b>SyncUp</b></div>
<h1>Making Teamwork Work Better.</h1><p style="font:700 18px Fraunces,serif;color:var(--rose-dark);margin-bottom:14px">Every Task. Every Deadline. Every Contribution.</p>
<p>A collaborative project-management platform that promotes accountability, transparency, fair contribution tracking, and effective teamwork among college students.</p>
<div class="row" style="justify-content:center"><button class="btn" data-act="started">Get Started</button><button class="ghost" data-act="login" data-id="yashit">Student demo</button><button class="ghost" data-act="login" data-id="t1">Teacher demo</button></div>
<div class="grid feat"><div class="card"><h3>Evidence first</h3><p class="mut">Photos, links, test results and timed work sessions attach to every task.</p></div><div class="card"><h3>Smart allocation</h3><p class="mut">Skills, workload and difficulty drive explained task suggestions.</p></div><div class="card"><h3>Teacher verified</h3><p class="mut">Teachers verify or request revisions. SyncUp never awards marks.</p></div></div>
<p class="mut" style="margin-top:20px"><a href="#" data-act="reset" style="color:inherit">Reset demo data</a></p></div></div>`;
}

function shell(body) {
  const isT = me().role === 'teacher',
    v = vis(),
    p = P();
  const nav = [
    ['dashboard', isT ? 'Overview' : 'Dashboard'],
    ...(isT ? [] : [['portfolio', 'Team portfolio']]),
    ['projects', 'Projects'],
    ['tasks', 'Tasks'],
    ['evidence', 'Evidence'],
    ...(isT ? [['review', 'Review queue']] : []),
    ['analytics', 'Analytics'],
    ['reports', 'Reports'],
    ['integrations', 'Integrations'],
  ];
  const sel =
    v.length &&
    p &&
    !(
      isT &&
      [
        'dashboard',
        'projects',
        'tasks',
        'evidence',
        'review',
        'analytics',
        'reports',
      ].includes(ui.view)
    ) &&
    ui.view !== 'portfolio'
      ? `<div class="top"><select data-act="proj">${v
          .map(
            (x) =>
              `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(
                x.name
              )}</option>`
          )
          .join('')}</select></div>`
      : '';
  return `<div class="shell"><aside><div class="logo" style="margin-bottom:14px">${LOGO}<b>SyncUp</b></div>${nav
    .map(
      ([k, l]) =>
        `<button class="nav ${
          ui.view === k ? 'on' : ''
        }" data-act="nav" data-id="${k}">${l}</button>`
    )
    .join('')}
<div style="margin-top:auto"><p class="mut">${esc(me().name)} (${
    me().role
  })</p><p class="mut" style="font-size:11px">Demo account picker. This is not real authentication.</p><button class="ghost sm" data-act="logout">Sign out</button></div></aside><main>${sel}${body}</main></div>`;
}

function dashboard() {
  if (me().role === 'teacher') return hier();
  const p = P();
  if (!p)
    return empty(
      'No project available yet. Ask your team to create one under Projects.'
    );
  const s = stats(S.me, p.id),
    pts = TS(p.id),
    tn = pts.length,
    tdone = pts.filter(isDone).length,
    tver = pts.filter((t) => t.status === 'verified').length,
    tsub = pts.filter((t) => t.status === 'submitted').length,
    mt = myTeam();
  const next = s.ts
    .filter((t) => !isDone(t))
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  return `<h2>Hi ${esc(me().name.split(' ')[0])} 👋</h2><p class="mut">${esc(
    me().name
  )} · ${
    mt ? esc(mt.t.name + ' · ' + mt.g.name + ' · ' + mt.s.name) : ''
  } · skills: ${me().skills.join(', ')}</p><br>
<div class="grid"><div class="card stat"><b>${
    S.projects.filter((x) => x.members.includes(S.me)).length
  }</b><span>Active projects</span></div><div class="card stat"><b>${
    s.n
  }</b><span>Assigned tasks</span></div><div class="card stat"><b style="color:var(--ok)">${
    s.done
  }</b><span>Completed by student</span></div><div class="card stat"><b style="color:var(--warn)">${
    s.sub
  }</b><span>Submitted for review</span></div><div class="card stat"><b>${
    s.verN
  }</b><span>Teacher-verified</span></div></div><br>
<div class="grid g2"><div class="card"><h3>My contribution · ${esc(
    p.name.split(' — ')[0]
  )}</h3>${bars([
    [
      'Student-reported completion',
      s.repPct,
      `${s.repPct}% · ${s.done}/${s.n}`,
      'var(--ok)',
    ],
    ['Teacher-verified', s.pct, `${s.pct}% · ${s.verN}/${s.n}`],
  ])}<p class="mut">${
    s.ev.length
  } evidence records (DEMO descriptions are labelled) · ${hrs(
    s.ms
  )} actually tracked · ${s.late} overdue</p></div>
<div class="card"><h3>Project progress</h3><div class="row" style="justify-content:space-around">${donut(
    pct(tdone, tn),
    'Student-reported',
    'var(--ok)'
  )}${donut(pct(tver, tn), 'Teacher-verified', 'var(--rose)')}</div>${
    p.estimate
      ? `<p><span class="badge b-sim">DEMO ESTIMATE</span> <b>${
          p.estimate
        }%</b> <span class="mut">${
          p.id === 'syncup'
            ? 'overall project progress'
            : 'project performance (illustrative)'
        }</span></p>`
      : ''
  }<p class="mut">${tsub} tasks awaiting faculty review</p></div>
<div class="card"><h3>Upcoming deadlines</h3>${
    next.length
      ? next
          .map(
            (t) =>
              `<p>${esc(t.title)}<br><span class="mut">${
                t.deadline < D(0) ? '⚠ overdue · ' : ''
              }${t.deadline}</span> ${sbadge(t)}</p>`
          )
          .join('')
      : empty('No open tasks. Everything assigned to you is completed.')
  }</div>
<div class="card"><h3>My team</h3><p>${
    mt
      ? esc(mt.t.name) + ' · ' + mt.t.members.map((m) => esc(m.name)).join(', ')
      : 'No team linked'
  }</p></div></div><br>
<div class="card"><h3>Activity timeline</h3>${timeline(p, 6)}</div><br>${
    mt ? portfolio(mt.t) : ''
  }`;
}

function timeline(p, n = 30) {
  const ids = TS(p.id).map((t) => t.id);
  const a = S.activity
    .filter(
      (x) =>
        (x.pid ? x.pid === p.id : p.id === 'syncup') &&
        (p.members.includes(x.uid) || x.uid === 't1')
    )
    .sort((x, y) => y.at - x.at)
    .slice(0, n);
  return a.length
    ? `<div class="tl">${a
        .map(
          (x) =>
            `<p class="${x.sim ? 's' : ''}"><b>${esc(U(x.uid).name)}</b> ${esc(
              x.text
            )} ${
              x.sim
                ? '<span class="badge b-sim">simulated</span>'
                : '<span class="badge b-real">recorded in SyncUp</span>'
            }<br><span class="mut">${fmt(x.at)}</span></p>`
        )
        .join('')}</div>`
    : empty('No activity yet.');
}

function projects() {
  if (me().role === 'teacher') return facProjects();
  const v = vis();
  return `<div class="top"><h2>Projects</h2><button class="btn" data-act="newproj">+ Create project</button></div><div class="grid g2">${
    v
      .map((p) => {
        const ts = TS(p.id),
          n = ts.filter((t) => t.status === 'verified').length,
          tm = p.teamId ? findTeam(p.teamId)?.t.name : '';
        return `<div class="card"><h3>${esc(p.name)}</h3><span class="badge b-${
          p.status
        }">${PST[p.status]}</span> <span class="badge">${esc(
          p.cat || TYPES[p.type] || p.type
        )}</span>${
          tm ? ` <span class="badge">${esc(tm)}</span>` : ''
        }<p class="mut" style="margin:8px 0">${esc(p.desc)}<br>${
          p.deadline
            ? 'Due ' + esc(p.deadlineLabel || p.deadline)
            : 'No deadline set'
        }</p>${bars([
          [
            'Teacher-verified progress',
            ts.length ? Math.round((n / ts.length) * 100) : 0,
          ],
        ])}<p class="mut">Team: ${
          p.members.map((m) => esc(U(m).name)).join(', ') || 'none yet'
        }</p><div class="row" style="justify-content:flex-start;margin-top:10px"><button class="ghost sm" data-act="addmember" data-id="${
          p.id
        }">Add member</button><button class="ghost sm" data-act="open" data-id="${
          p.id
        }">Open details</button><button class="ghost sm danger" data-act="delproj" data-id="${
          p.id
        }">Delete</button></div></div>`;
      })
      .join('') || empty('No projects yet. Create one.')
  }</div>`;
}

function tasks() {
  const p = P();
  if (!p) return empty('Create a project first.');
  const t = me(),
    list = TS(p.id).filter(
      (x) => t.role === 'teacher' || !ui.mine || x.assignee === S.me
    ),
    tm = S.timer;
  return `<div class="top"><h2>Tasks</h2><div class="row">${
    t.role === 'student'
      ? `<button class="ghost" data-act="mine">${
          ui.mine ? 'Show whole team' : 'Show only mine'
        }</button>`
      : ''
  }<button class="btn" data-act="newtask">+ New task</button></div></div>
${
  tm
    ? `<div class="card" style="margin-bottom:14px"><span class="mut">Work session on</span> <b>${esc(
        S.tasks.find((x) => x.id === tm.tid)?.title
      )}</b> <span class="timer" id="clk"></span> <button class="ghost sm" data-act="pause">${
        tm.run ? 'Pause' : 'Resume'
      }</button> <button class="btn sm" data-act="stop">Stop and save</button></div>`
    : ''
}
<div class="card" style="overflow-x:auto"><table><tr><th>Task</th><th>Owner</th><th>Due</th><th>Status</th><th></th></tr>${
    list
      .map((x) => {
        const mine = x.assignee === S.me;
        return `<tr><td><b>${esc(x.title)}</b>${
          x.demo ? ' <span class="badge b-sim">DEMO</span>' : ''
        }<br><span class="mut">${x.skill} · difficulty ${x.diff}/3</span>${
          x.feedback ? `<br><span class="mut">💬 ${esc(x.feedback)}</span>` : ''
        }</td><td>${esc(U(x.assignee).name)}</td><td>${
          x.deadline
        }</td><td>${sbadge(x)}</td>
<td><div class="row">${
          mine && x.status !== 'verified'
            ? `<button class="ghost sm" data-act="start" data-id="${
                x.id
              }">Start</button>${
                !isDone(x)
                  ? `<button class="ghost sm" data-act="markdone" data-id="${x.id}">Mark done</button>`
                  : ''
              }<button class="ghost sm" data-act="evid" data-id="${
                x.id
              }">Evidence</button><button class="ghost sm" data-act="submit" data-id="${
                x.id
              }">Submit</button>`
            : ''
        }${
          t.role === 'teacher' && x.status === 'submitted'
            ? `<button class="btn sm" data-act="verify" data-id="${x.id}">Verify</button><button class="ghost sm" data-act="revise" data-id="${x.id}">Revise</button>`
            : ''
        }<button class="ghost sm" data-act="edittask" data-id="${
          x.id
        }">Edit</button><button class="ghost sm danger" data-act="deltask" data-id="${
          x.id
        }">✕</button></div></td></tr>`;
      })
      .join('') || `<tr><td colspan="5">${empty('No tasks to show.')}</td></tr>`
  }</table></div>`;
}

function evidencePage() {
  const p = P(),
    ids = TS(p.id).map((t) => t.id),
    list = S.evidence
      .filter(
        (e) =>
          ids.includes(e.tid) && (me().role === 'teacher' || e.uid === S.me)
      )
      .sort((a, b) => b.at - a.at);
  return `<div class="top"><div><h2>Evidence records</h2><p class="mut">Screenshots, screen recordings (playable in preview), PDFs, slides and documents. Timestamps are real upload times.</p></div>${
    me().role === 'student'
      ? `<button class="btn" data-act="upev">Upload Evidence</button>`
      : ''
  }</div><div class="grid g2">${
    list.map(evCard).join('') ||
    `<div class="card"><p class="mut">No evidence uploaded for this project yet.</p>${
      me().role === 'student'
        ? `<button class="btn sm" data-act="upev">Upload Evidence</button>`
        : ''
    }</div>`
  }</div>`;
}

function review() {
  const p = P(),
    q = TS(p.id).filter((t) => t.status === 'submitted');
  return `<h2>Review queue</h2><p class="mut">Verify the work only when the evidence supports it.</p><br>${
    q
      .map((t) => {
        const ev = S.evidence.filter((e) => e.tid === t.id);
        return `<div class="card" style="margin-bottom:14px"><h3>${esc(
          t.title
        )}</h3><p class="mut">${esc(U(t.assignee).name)} · ${hrs(
          S.sessions.filter((s) => s.tid === t.id).reduce((a, s) => a + s.ms, 0)
        )} tracked · ${ev.length} evidence</p>${ev
          .map(
            (e) =>
              `<p>• <b>${e.kind}</b>${
                e.sim ? ' <span class="badge b-sim">simulated</span>' : ''
              }: ${esc(e.text)} ${
                e.url
                  ? `<a href="${esc(
                      e.url
                    )}" target="_blank" rel="noopener">link</a>`
                  : ''
              }${
                e.img
                  ? `<br><img src="${e.img}" style="max-width:140px;border-radius:10px">`
                  : ''
              }</p>`
          )
          .join(
            ''
          )}<div class="row" style="justify-content:flex-start"><button class="btn sm" data-act="verify" data-id="${
          t.id
        }">Verify</button><button class="ghost sm" data-act="revise" data-id="${
          t.id
        }">Request revision</button></div></div>`;
      })
      .join('') || empty('Nothing waiting for review.')
  }`;
}

function analytics() {
  const p = P(),
    ts = TS(p.id),
    n = ts.length,
    st = p.members.map((m) => ({ m, ...stats(m, p.id) })),
    sam = (S.sampleHours && S.sampleHours[p.id]) || {},
    sTot = Object.values(sam).reduce((a, x) => a + x.h, 0),
    aTot = st.reduce((a, x) => a + x.ms, 0),
    maxH = Math.max(
      1,
      ...st.map((x) => (sam[x.m] || { h: 0 }).h),
      ...st.map((x) => x.ms / 36e5)
    );
  return `<h2>Contribution analytics</h2><p class="mut">${esc(
    p.name
  )} · DEMO and SAMPLE values are labelled. Teacher-verified figures come only from recorded approvals.</p><br>
<div class="grid g2"><div class="card"><h3>Team progress</h3><div class="row" style="justify-content:space-around">${donut(
    pct(ts.filter(isDone).length, n),
    'Student-reported completion',
    'var(--ok)'
  )}${donut(
    pct(ts.filter((t) => t.status === 'verified').length, n),
    'Teacher-verified progress',
    'var(--rose)'
  )}</div><p class="mut">${n} tasks · ${
    ts.filter((t) => t.status === 'submitted').length
  } awaiting faculty review</p>${
    p.estimate
      ? `<p><span class="badge b-sim">DEMO ESTIMATE</span> <b>${
          p.estimate
        }%</b> <span class="mut">${
          p.id === 'spacex'
            ? 'sample project performance (illustrative, not task completion)'
            : 'overall project progress'
        }</span> <button class="ghost sm noprint" data-act="editest" data-id="${
          p.id
        }">Edit</button></p>`
      : ''
  }</div>
<div class="card"><h3>Student contributions</h3><table><tr><th>Student</th><th>Assigned</th><th>Completed</th><th>Verified</th><th>Demo est.</th></tr>${st
    .map(
      (x) =>
        `<tr><td>${esc(U(x.m).name)}</td><td>${
          x.n
        }</td><td style="color:var(--ok);font-weight:700">${x.done} (${
          x.repPct
        }%)</td><td>${x.verN}</td><td><span class="badge b-sim">DEMO</span> ${
          sTot ? Math.round(((sam[x.m] || { h: 0 }).h / sTot) * 100) : 0
        }%</td></tr>`
    )
    .join(
      ''
    )}</table><p class="mut">Demo estimate = share of sample hours. Task counts here are demonstration records.</p></div>
<div class="card"><h3>Work hours</h3><span class="badge b-sim">SAMPLE DATA · illustrative hours (${sTot} h)</span>${bars(
    st.map((x) => [
      U(x.m).name,
      ((sam[x.m] || { h: 0 }).h / maxH) * 100,
      `${(sam[x.m] || { h: 0 }).h} h (sample)`,
    ])
  )}<span class="badge b-real">Actually tracked in SyncUp (${hrs(
    aTot
  )})</span>${bars(
    st.map((x) => [U(x.m).name, (x.ms / 36e5 / maxH) * 100, hrs(x.ms)])
  )}<div class="row noprint" style="justify-content:flex-start"><button class="ghost sm" data-act="editsample" data-id="${
    p.id
  }">Edit sample hours</button>${st
    .map(
      (x) =>
        `<button class="ghost sm" data-act="sessions" data-p="${
          p.id
        }" data-u="${x.m}">${esc(U(x.m).name.split(' ')[0])} sessions</button>`
    )
    .join('')}</div></div>
<div class="card"><h3>Evidence</h3><table><tr><th>Student</th><th>Real uploads</th><th>Sample descriptions</th><th>Pending uploads</th></tr>${st
    .map(
      (x) =>
        `<tr><td>${esc(U(x.m).name)}</td><td>${
          x.ev.filter((e) => !e.demo).length
        }</td><td><span class="badge b-sim">DEMO</span> ${
          x.ev.filter((e) => e.demo).length
        }</td><td>${
          x.ts.filter(
            (t) =>
              isDone(t) && !S.evidence.some((e) => e.tid === t.id && !e.demo)
          ).length
        }</td></tr>`
    )
    .join(
      ''
    )}</table><p class="mut">Pending uploads = completed tasks with no real evidence uploaded yet.</p></div></div><br><div class="card"><h3>Activity timeline</h3>${timeline(
    p
  )}</div>`;
}

function reportCard(p, m) {
  const s = stats(m, p.id),
    u = U(m),
    sh = sampleH(p.id, m),
    g = S.grades[p.id + '|' + m];
  return `<div class="card"><h2>${esc(u.name)}</h2><p class="mut">${esc(
    p.name
  )} · generated ${fmt(Date.now())}</p><br>
<div class="grid"><div class="stat"><b style="color:var(--ok)">${s.done}/${
    s.n
  }</b><span>Tasks completed by student</span></div><div class="stat"><b>${
    s.verN
  }/${
    s.n
  }</b><span>Faculty-verified tasks</span></div><div class="stat"><b style="color:var(--warn)">${
    s.sub
  }</b><span>Awaiting faculty review</span></div><div class="stat"><b>${hrs(
    s.ms
  )}</b><span>Actually tracked in SyncUp</span></div>${
    sh
      ? `<div class="stat"><b>${sh.h} h</b><span>Illustrative hours <span class="badge b-sim">SAMPLE</span></span></div>`
      : ''
  }</div><br>
<table><tr><th>Task</th><th>Status</th><th>Evidence</th></tr>${s.ts
    .map(
      (t) =>
        `<tr><td><b>${esc(t.title)}</b>${
          t.demo ? ' <span class="badge b-sim">DEMO</span>' : ''
        }${
          !isDone(t)
            ? '<br><span class="badge b-revision">Incomplete</span>'
            : ''
        }<br><span class="mut">${
          t.deadline ? 'due ' + t.deadline : ''
        }</span></td><td>${sbadge(t)}${
          t.feedback ? `<br><span class="mut">${esc(t.feedback)}</span>` : ''
        }</td><td>${
          S.evidence
            .filter((e) => e.tid === t.id)
            .map(
              (e) =>
                `${e.kind}${e.sim ? ' (simulated)' : ''}${
                  e.demo ? ' (DEMO DATA)' : ''
                }: ${esc(e.text)}`
            )
            .join('<br>') || '<span class="mut">None uploaded</span>'
        }</td></tr>`
    )
    .join('')}</table>
<p style="margin-top:12px"><b>Faculty grade:</b> ${gradeText(
    g
  )}</p><p class="mut" style="margin-top:12px">Student-reported completion is what the student says is done. Only teacher verification counts as verified. Records tagged DEMO or SAMPLE are demonstration data, not real uploads. This report does not award marks.</p></div>`;
}
function reports() {
  const p = P(),
    m =
      ui.rep && p.members.includes(ui.rep)
        ? ui.rep
        : me().role === 'student' && p.members.includes(S.me)
        ? S.me
        : p.members[0];
  if (!m) return empty('Add team members first.');
  return (
    `<div class="top noprint"><h2>Contribution report</h2><div class="row">${
      me().role === 'teacher'
        ? `<select data-act="rep">${p.members
            .map(
              (x) =>
                `<option value="${x}" ${x === m ? 'selected' : ''}>${esc(
                  U(x).name
                )}</option>`
            )
            .join('')}</select>`
        : ''
    }<button class="btn" onclick="print()">Print report</button></div></div>` +
    reportCard(p, m)
  );
}

function integrations() {
  const p = P();
  return `<h2>Integrations</h2><p class="mut">Future authorized connectors feed the same evidence model.</p><br><div class="grid g2"><div class="card"><h3>GitHub <span class="badge b-sim">simulated in prototype</span></h3><div class="note">This demo does not contact GitHub. The button below generates sample commit and pull-request evidence so you can show how it would appear.</div><button class="btn" data-act="simgh">Simulate GitHub sync</button></div>
<div class="card"><h3>What is real</h3><p><span class="badge b-real">real</span> work sessions, timestamps, evidence uploads, teacher verification, reports</p><br><p><span class="badge b-sim">simulated</span> GitHub commits, PRs, issues</p><br><p class="mut">Not monitored: ChatGPT, VS Code or any other application. SyncUp only records what students do inside it, or what they authorize through an integration.</p></div></div>`;
}

/* ---------- v3: hierarchy, portfolio, projects ---------- */
const L = ['org', 'year', 'section', 'group', 'team', 'project'],
  KEYOF = { year: 'y', section: 's', group: 'g', team: 't', project: 'pr' };
const TYPES = {
    software: 'Software',
    'case-study': 'Case Study / Presentation',
    research: 'Research',
    hardware: 'Hardware',
    hybrid: 'Hybrid',
    other: 'Other',
  },
  PST = { upcoming: 'Upcoming', ongoing: 'Ongoing', completed: 'Completed' };
const BLOBS = {},
  col = () => S.colleges[0],
  dep = () => col().departments[0];
function allTeams() {
  const r = [];
  dep().years.forEach((y) =>
    y.sections.forEach((s) =>
      s.groups.forEach((g) => g.teams.forEach((t) => r.push({ y, s, g, t })))
    )
  );
  return r;
}
const findTeam = (id) => allTeams().find((x) => x.t.id === id),
  teamOf = (u) => allTeams().find((x) => x.t.members.some((m) => m.uid === u)),
  myTeam = () => (S.me ? teamOf(S.me) : null);
const teamProjects = (tid) => S.projects.filter((p) => p.teamId === tid),
  canSee = (p) => me().role === 'teacher' || p.members.includes(S.me),
  vis = () => (S.me ? S.projects.filter(canSee) : []);
function ctxOf() {
  const n = ui.nav,
    y = dep().years.find((x) => x.id === n.y),
    s = y?.sections.find((x) => x.id === n.s),
    g = s?.groups.find((x) => x.id === n.g),
    t = g?.teams.find((x) => x.id === n.t);
  return { y, s, g, t, pr: S.projects.find((x) => x.id === n.pr) };
}
function srcOf(r) {
  if (BLOBS[r.id]) return BLOBS[r.id];
  const d = r.data || r.img;
  if (!d) return '';
  try {
    const [h, b] = d.split(','),
      m = h.match(/:(.*?);/)[1],
      bin = atob(b),
      a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return (BLOBS[r.id] = URL.createObjectURL(new Blob([a], { type: m })));
  } catch (e) {
    return d;
  }
}
function showPreview(title, mime, src, name) {
  const inner = !src
    ? `<p class="mut">This file was too large to keep in browser storage and can only be previewed in the session where it was uploaded. Please upload it again to preview.</p>`
    : /^image\//.test(mime)
    ? `<img src="${src}" alt="" style="max-width:100%;border-radius:12px">`
    : /^video\//.test(mime)
    ? `<video src="${src}" controls style="max-width:100%;border-radius:12px"></video>`
    : mime === 'application/pdf'
    ? `<iframe src="${src}" style="width:100%;height:60vh;border:0"></iframe>`
    : `<a class="btn" href="${src}" download="${esc(name)}">Download ${esc(
        name
      )}</a>`;
  $(
    '#modal'
  ).innerHTML = `<div class="box" style="width:min(760px,100%)"><h3>${esc(
    title
  )}</h3>${inner}<div class="row" style="margin-top:14px"><button class="ghost" data-act="close">Close</button></div></div>`;
  $('#modal').classList.add('on');
}
function crumbs() {
  const n = ui.nav,
    k = ctxOf(),
    lv = L.indexOf(n.lvl),
    isT = me().role === 'teacher',
    o = [];
  if (isT) {
    o.push([col().name, 'org']);
    if (lv >= 1 && k.y) o.push([k.y.name, 'year', k.y.id]);
    if (lv >= 2 && k.s) o.push([k.s.name, 'section', k.s.id]);
    if (lv >= 3 && k.g) o.push([k.g.name, 'group', k.g.id]);
    if (lv >= 4 && k.t) o.push([k.t.name, 'team', k.t.id]);
  } else {
    const m = myTeam();
    if (m) {
      o.push([`${col().name} › ${m.y.name} › ${m.s.name} › ${m.g.name}`]);
      o.push([m.t.name, 'team', m.t.id]);
    }
  }
  if (n.lvl === 'project' && k.pr) {
    const t = isT ? k.t : myTeam()?.t;
    if (t) o.push(['Project Portfolio', 'team', t.id]);
    o.push([k.pr.name.split(' — ')[0]]);
  }
  return `<nav class="crumbs noprint">${o
    .map((x, i) =>
      i === o.length - 1
        ? `<b>${esc(x[0])}</b>`
        : x[1]
        ? `<a href="#" data-act="go" data-l="${x[1]}"${
            x[2] !== undefined ? ` data-v="${esc(x[2])}"` : ''
          }>${esc(x[0])}</a>`
        : `<span>${esc(x[0])}</span>`
    )
    .join(' › ')}</nav>`;
}
const tile = (l, v, c1, c2, h, sub) =>
  `<div class="card tile" tabindex="0" data-act="go" data-l="${l}" data-v="${esc(
    v
  )}" style="--c1:${c1};--c2:${c2}"><h3>${h}</h3><p class="mut">${sub}</p></div>`;
function hier() {
  const n = ui.nav,
    k = ctxOf(),
    back =
      n.lvl !== 'org'
        ? `<button class="ghost sm noprint" data-act="back">← Back</button>`
        : '',
    head = crumbs() + back;
  if (n.lvl === 'project' && k.pr) return head + projectView(k.pr);
  if (n.lvl === 'team' && k.t) return head + teamView(k.t);
  if (n.lvl === 'group' && k.g)
    return (
      head +
      `<h2>${esc(k.g.name)} — Teams</h2><p class="mut">${esc(k.s.name)} · ${esc(
        k.y.name
      )}</p><br><div class="grid">${k.g.teams
        .map(
          (x) =>
            `<div class="card tile" tabindex="0" data-act="go" data-l="team" data-v="${
              x.id
            }" style="--c1:${k.s.c1};--c2:${k.s.c2}"><h3>${esc(
              x.name
            )}</h3><p>(${
              x.members.map((m) => esc(m.name)).join(', ') || 'no members yet'
            })</p>${
              x.note ? `<p class="mut">${esc(x.note)}</p>` : ''
            }<button class="ghost sm" data-act="editteam" data-id="${
              x.id
            }">Edit members</button></div>`
        )
        .join('')}</div>`
    );
  if (n.lvl === 'section' && k.s)
    return (
      head +
      `<h2>${esc(k.s.name)} — Groups</h2><p class="mut">${esc(
        k.y.name
      )}</p><br><div class="grid g2">${k.s.groups
        .map((g) =>
          tile(
            'group',
            g.id,
            k.s.c1,
            k.s.c2,
            esc(g.name),
            g.teams.length + ' teams'
          )
        )
        .join('')}</div>`
    );
  if (n.lvl === 'year' && k.y)
    return (
      head +
      `<h2>${esc(
        k.y.name
      )} — Sections</h2><p class="mut">Choose a section to see its groups.</p><br><div class="grid">${k.y.sections
        .map((s) =>
          tile(
            'section',
            s.id,
            s.c1,
            s.c2,
            esc(s.name),
            s.groups.map((g) => g.name).join(' · ')
          )
        )
        .join('')}</div>`
    );
  const tms = allTeams(),
    names = new Set(
      tms.flatMap((x) => x.t.members.map((m) => m.name.toLowerCase()))
    ),
    Y = dep().years,
    secs = Y.reduce((a, y) => a + y.sections.length, 0),
    grp = Y.reduce(
      (a, y) => a + y.sections.reduce((b, s) => b + s.groups.length, 0),
      0
    );
  const st = [
    ['Academic Years', Y.length],
    ['Sections', secs],
    ['CS Groups', grp],
    ['Teams', tms.length],
    ['Registered Projects', S.projects.length],
    ['Awaiting Review', S.tasks.filter((x) => x.status === 'submitted').length],
  ];
  return `<div class="welcome"><p class="mut">Faculty Dashboard</p><h2>Welcome back, ${esc(
    me().name
  )}</h2><p><b>Department of ${esc(dep().name)}</b><br><span class="mut">${esc(
    col().name
  )}</span></p></div><br><h3>Faculty overview</h3><div class="grid">${st
    .map(
      ([l, v]) => `<div class="card stat"><b>${v}</b><span>${l}</span></div>`
    )
    .join(
      ''
    )}<div class="card stat tile" tabindex="0" data-act="nav" data-id="analytics"><b>→</b><span>Contribution Analytics</span></div></div><br><h3>Academic Years</h3><div class="grid">${Y.map(
    (y) =>
      tile(
        'year',
        y.id,
        '#FDEBEF',
        '#D95D7E',
        esc(y.name.toUpperCase()),
        y.sections.length + ' sections'
      )
  ).join(
    ''
  )}</div><p class="mut" style="margin-top:18px">Account selection in this demo is not real authentication, and data is stored only in this browser.</p>`;
}
const gradeLine = (m) => {
  const t = teamOf(m)?.t,
    g = t && S.grades[t.id + '|' + m];
  return `<p><b>Teacher grade (optional, set by teacher only):</b> ${
    g
      ? esc(g.grade || '—') + (g.remarks ? ' · ' + esc(g.remarks) : '')
      : 'Not graded'
  }</p>`;
};
const sampleBlock = () => {
  const a = S.sample.analytics;
  return `<div class="card sample" style="margin-top:16px"><span class="badge b-sim">SAMPLE DEMO DATA</span><h3 style="margin-top:8px">Illustrative contribution analytics</h3><p class="mut">Not real recorded work. For presentation only and kept separate from tracked sessions and teacher-verified progress.</p>${bars(
    a.map((x) => [
      x.name,
      x.pct,
      `${x.pct}% task completion (sample) · ${x.h} h (sample)`,
    ])
  )}<p><b>Total sample hours: ${a.reduce(
    (q, x) => q + x.h,
    0
  )} h</b></p></div>`;
};
const sampleEv = () =>
  `<h3 style="margin:22px 0 10px">Sample evidence entries <span class="badge b-sim">SAMPLE</span></h3><div class="grid">${[
    ['Screenshot', 'Task board overview'],
    ['Screen recording', 'Work timer walkthrough'],
    ['Presentation file', 'Draft presentation'],
  ]
    .map(
      ([k, t]) =>
        `<div class="card sample"><span class="badge b-sim">SAMPLE · ${k}</span><h3 style="margin-top:8px">${t}</h3><p class="mut">Placeholder only. No file attached, no timestamp, not counted in analytics.</p></div>`
    )
    .join('')}</div>`;
const evCard = (e) => {
  const t = S.tasks.find((x) => x.id === e.tid),
    r =
      e.review === 'accepted'
        ? ['verified', 'Teacher accepted']
        : e.review === 'revision'
        ? ['revision', 'Revision requested']
        : ['submitted', 'Teacher review pending'];
  return `<div class="card ev"><span class="badge">${esc(
    e.kind
  )}</span> <span class="badge b-${r[0]}">${r[1]}</span>${
    e.sim ? ' <span class="badge b-sim">simulated</span>' : ''
  }${
    e.demo ? ' <span class="badge b-sim">DEMO DATA</span>' : ''
  }<h3 style="margin-top:8px">${esc(e.title || e.kind)}</h3><p>${esc(
    e.text
  )}</p>${
    e.url
      ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(
          e.url
        )}</a>`
      : ''
  }<p class="mut">${esc(U(e.uid).name)} · task: ${esc(t?.title || '—')}<br>${
    e.demo ? 'Demo data (no real timestamp)' : fmt(e.at)
  }${
    e.file ? ` · ${esc(e.file)} (${esc(e.mime || 'file')})` : ''
  }</p><div class="row" style="justify-content:flex-start">${
    e.demo && (me().role === 'teacher' || e.uid === S.me)
      ? `<button class="ghost sm" data-act="editev" data-id="${e.id}">Edit description</button>`
      : ''
  }${
    e.file || e.img
      ? `<button class="ghost sm" data-act="preview" data-id="${e.id}">Preview</button>`
      : ''
  }${
    me().role === 'teacher'
      ? `<button class="btn sm" data-act="evrev" data-id="${e.id}" data-v="accepted">Accept</button><button class="ghost sm" data-act="evrev" data-id="${e.id}" data-v="revision">Request revision</button>`
      : ''
  }</div></div>`;
};
function portfolio(t) {
  const ps = teamProjects(t.id),
    lab = (p) =>
      p.status === 'completed'
        ? p.verified
          ? 'Teacher-verified completed'
          : 'Team-reported completed'
        : PST[p.status];
  const card = (p) =>
    `<div class="card pcard"><span class="badge b-${p.status}">${lab(
      p
    )}</span><h3 style="margin-top:8px">${esc(p.name)}</h3><p class="mut">${esc(
      p.cat || TYPES[p.type] || p.type
    )}</p><p>${esc(p.desc.slice(0, 140))}${
      p.desc.length > 140 ? '…' : ''
    }</p><p class="mut">Team: ${
      p.members.map((m) => esc(U(m).name)).join(', ') || '—'
    }${
      p.deadline ? `<br>Deadline: ${esc(p.deadlineLabel || p.deadline)}` : ''
    }</p><div class="row" style="justify-content:flex-start"><button class="btn sm" data-act="go" data-l="project" data-v="${
      p.id
    }">View Details</button>${
      p.status === 'upcoming'
        ? `<button class="ghost sm" data-act="setst" data-id="${p.id}" data-v="ongoing">Start project</button>`
        : p.status === 'ongoing'
        ? `<button class="ghost sm" data-act="setst" data-id="${p.id}" data-v="completed">Mark completed</button>`
        : ''
    }</div></div>`;
  const colm = (st, title, none) => {
    const l = ps.filter((p) => p.status === st);
    return `<div><h3>${title}</h3><div class="grid" style="grid-template-columns:1fr">${
      l.map(card).join('') || none
    }${
      st === 'upcoming' && l.length
        ? `<button class="btn" data-act="newproj" data-id="${t.id}">+ Create New Project</button>`
        : ''
    }</div></div>`;
  };
  const hist = [
    ...ps.filter((p) => p.status === 'completed'),
    ...ps.filter((p) => p.status === 'ongoing'),
    ...ps.filter((p) => p.status === 'upcoming'),
  ];
  return `<h2>TEAM PROJECT PORTFOLIO</h2><br><div class="card"><h3>Project history</h3><div class="hist">${hist
    .map(
      (p, i) =>
        `<div class="hnode h-${p.status}"><i></i><b>${esc(
          p.name
        )}</b><span>Project ${i + 1} · ${PST[p.status]}</span></div>`
    )
    .join('')}${
    ps.some((p) => p.status === 'upcoming')
      ? ''
      : `<div class="hnode h-upcoming"><i></i><b>Future projects</b><span>Upcoming</span></div>`
  }</div></div><br><div class="pgrid">${colm(
    'completed',
    'Completed Projects',
    `<p class="mut">No completed projects.</p>`
  )}${colm(
    'ongoing',
    'Ongoing Projects',
    `<p class="mut">No ongoing projects.</p>`
  )}${colm(
    'upcoming',
    'Upcoming Projects',
    `<div class="card empty"><h3>Your next big idea starts here.</h3><p class="mut">No upcoming projects confirmed yet.</p><button class="btn" data-act="newproj" data-id="${t.id}">+ Create New Project</button></div>`
  )}</div>`;
}
function teamView(t) {
  const isT = me().role === 'teacher';
  return `<h2>${esc(t.name.toUpperCase())} — PROJECTS</h2><p class="mut">${
    t.members
      .map((m) => esc(m.name) + (m.role ? ' (' + esc(m.role) + ')' : ''))
      .join(', ') || 'No members yet'
  }${
    t.note ? ' · ' + esc(t.note) : ''
  }</p><div class="row noprint" style="justify-content:flex-start;margin:10px 0">${
    isT
      ? `<button class="ghost sm" data-act="editteam" data-id="${t.id}">Edit members</button>`
      : ''
  }</div>${portfolio(t)}`;
}
const PTABS = [
  ['overview', 'Overview'],
  ['tasks', 'Tasks'],
  ['contrib', 'Contributions'],
  ['evidence', 'Evidence'],
  ['analytics', 'Analytics'],
  ['reports', 'Reports'],
  ['review', 'Faculty Review'],
];
function projectView(p) {
  if (!canSee(p)) return empty('You do not have access to this project.');
  ui.pid = p.id;
  const isT = me().role === 'teacher',
    tab = PTABS.some((x) => x[0] === ui.ptab) ? ui.ptab : 'overview',
    stg = ['upcoming', 'ongoing', 'completed'];
  const lab =
    p.status === 'completed'
      ? p.verified
        ? 'Teacher-verified completed'
        : 'Team-reported completed (not teacher-verified)'
      : PST[p.status];
  const head = `<div class="card"><span class="badge b-${
    p.status
  }">${lab}</span> <span class="badge">${esc(
    p.cat || TYPES[p.type] || p.type
  )}</span><h2 style="margin-top:8px">${esc(
    p.name
  )}</h2><p class="mut" style="margin:6px 0">${
    p.deadline
      ? 'Deadline: ' + esc(p.deadlineLabel || p.deadline)
      : 'No deadline set'
  } · Team: ${
    p.members.map((m) => esc(U(m).name)).join(', ') || '—'
  }</p><div class="row noprint" style="justify-content:flex-start"><label class="mut">Status <select data-act="setst" data-id="${
    p.id
  }">${stg
    .map(
      (k) =>
        `<option value="${k}" ${k === p.status ? 'selected' : ''}>${
          PST[k]
        }</option>`
    )
    .join('')}</select></label>${
    isT && p.status === 'completed'
      ? `<button class="btn sm" data-act="verifyproj" data-id="${p.id}">${
          p.verified ? 'Remove teacher verification' : 'Mark teacher-verified'
        }</button>`
      : ''
  }</div></div>`;
  const tabs = `<div class="tabs noprint">${PTABS.map(
    ([k, l]) =>
      `<button class="tab ${
        k === tab ? 'on' : ''
      }" data-act="ptab" data-v="${k}">${
        k === 'review' && !isT ? 'Teacher Feedback' : l
      }</button>`
  ).join('')}</div>`;
  const body = {
    overview: () => pOverview(p),
    tasks,
    contrib: () => pContrib(p),
    evidence: evidencePage,
    analytics,
    reports,
    review: () => pReview(p),
  }[tab]();
  return head + tabs + `<div class="tabbody">${body}</div>`;
}
function pOverview(p) {
  const ts = TS(p.id),
    n = ts.length,
    dn = ts.filter(isDone).length,
    sub = ts.filter((x) => x.status === 'submitted').length,
    vn = ts.filter((x) => x.status === 'verified').length,
    stg = ['upcoming', 'ongoing', 'completed'];
  return `<div class="grid g2"><div class="card"><h3>About</h3><p>${esc(
    p.desc
  )}</p>${
    p.topics
      ? `<p class="mut" style="margin-top:8px">Topics: ${p.topics
          .map(esc)
          .join(' · ')}</p>`
      : ''
  }${
    p.id === 'spacex'
      ? `<p class="mut" style="margin-top:8px">Presentation: ${
          p.files.length ? 'Submitted' : 'not attached yet'
        } · Pending student tasks: ${n - dn}</p>`
      : ''
  }</div>
<div class="card"><h3>Progress indicators</h3>${
    n
      ? bars([
          [
            'Student-reported completion',
            pct(dn, n),
            `${pct(dn, n)}% · ${dn}/${n}`,
            'var(--ok)',
          ],
          [
            'Submitted for review',
            pct(sub, n),
            `${sub} awaiting faculty`,
            'var(--warn)',
          ],
          [
            'Teacher-verified progress',
            pct(vn, n),
            `${pct(vn, n)}% · ${vn}/${n}`,
          ],
        ])
      : '<p class="mut">No tasks yet.</p>'
  }${
    p.estimate
      ? `<span class="badge b-sim">DEMO ESTIMATE</span> <b>${
          p.estimate
        }%</b> <span class="mut">${
          p.id === 'spacex'
            ? 'sample project performance (illustrative)'
            : 'overall project progress'
        }</span><div class="bar est"><i style="width:${
          p.estimate
        }%"></i></div><button class="ghost sm noprint" data-act="editest" data-id="${
          p.id
        }">Edit estimate</button><p class="mut">Not teacher-verified. Teacher approval appears only when recorded.</p>`
      : ''
  }</div></div><br>
<div class="grid g2"><div class="card"><h3>Status history</h3><div class="hist">${stg
    .map(
      (k) =>
        `<div class="hnode h-${k} ${k === p.status ? 'cur' : ''}"><i></i><b>${
          PST[k]
        }</b><span>${k === p.status ? 'Current status' : ''}</span></div>`
    )
    .join(
      ''
    )}</div><p class="mut">No dates are recorded for earlier stages.</p></div>
<div class="card"><h3>Presentation and files</h3>${
    p.files
      .map(
        (f) =>
          `<p>📎 ${esc(f.file)} <span class="mut">· ${esc(
            U(f.by).name
          )} · ${fmt(
            f.at
          )}</span> <button class="ghost sm" data-act="pfprev" data-pid="${
            p.id
          }" data-id="${f.id}">Preview</button>${
            srcOf(f)
              ? ''
              : ' <span class="badge b-revision">File not available in this browser, please reattach</span>'
          }</p>`
      )
      .join('') || empty('No presentation attached yet.')
  }<button class="ghost sm noprint" data-act="attach" data-id="${
    p.id
  }">Attach presentation or file</button></div></div><br><div class="card"><h3>Activity timeline</h3>${timeline(
    p,
    15
  )}</div>`;
}
function pContrib(p) {
  const t = p.teamId ? (findTeam(p.teamId) || {}).t : null,
    isT = me().role === 'teacher';
  return `<div class="grid">${
    p.members
      .map((m) => {
        const s = stats(m, p.id),
          u = U(m),
          sh = sampleH(p.id, m),
          g = S.grades[p.id + '|' + m],
          mm = t && t.members.find((x) => x.uid === m),
          r = mm && mm.role;
        return `<div class="card"><h3>${esc(u.name)}</h3>${
          r ? `<span class="badge">${esc(r)}</span>` : ''
        }<p class="mut" style="margin:8px 0">${(u.resp || [])
          .map(esc)
          .join(' · ')}</p><p>${
          s.n
        } tasks assigned · <b style="color:var(--ok)">${
          s.done
        } completed by student</b><br>${s.sub} awaiting faculty review · ${
          s.verN
        } teacher-verified<br>${s.ev.length} evidence records · ${hrs(
          s.ms
        )} actually tracked${
          sh
            ? `<br><span class="badge b-sim">SAMPLE</span> ${sh.h} h illustrative`
            : ''
        }</p>${bars([
          ['Student-reported', s.repPct, `${s.repPct}%`, 'var(--ok)'],
          ['Teacher-verified', s.pct, `${s.pct}%`],
        ])}<p class="mut">Grade: ${gradeText(
          g
        )}</p><div class="row" style="justify-content:flex-start"><button class="ghost sm" data-act="sessions" data-p="${
          p.id
        }" data-u="${m}">Work sessions</button>${
          isT
            ? `<button class="ghost sm" data-act="grade" data-p="${p.id}" data-u="${m}">Set grade</button>`
            : ''
        }</div></div>`;
      })
      .join('') || empty('No members.')
  }</div><p class="mut" style="margin-top:12px">Records tagged DEMO or SAMPLE are demonstration data, not real work.</p>`;
}
function pReview(p) {
  const isT = me().role === 'teacher',
    ts = TS(p.id),
    sub = ts.filter((x) => x.status === 'submitted'),
    rv = (p.reviews || []).slice().reverse();
  return `<div class="card"><h3>${
    isT ? 'Faculty review panel' : 'Teacher feedback'
  }</h3>${
    p.id === 'syncup'
      ? '<p class="note">Submitted tasks and evidence tagged DEMO are demonstration data. Teacher verification is real: nothing becomes verified until the teacher verifies it.</p>'
      : ''
  }${
    isT
      ? `<h3>Submissions awaiting review (${sub.length})</h3>${
          sub
            .map(
              (t) =>
                `<div class="card" style="margin-bottom:12px"><b>${esc(
                  t.title
                )}</b> ${
                  t.demo ? '<span class="badge b-sim">DEMO DATA</span>' : ''
                }<p class="mut">${esc(U(t.assignee).name)} · due ${
                  t.deadline
                }</p>${
                  S.evidence
                    .filter((e) => e.tid === t.id)
                    .map(evCard)
                    .join('') || '<p class="mut">No evidence attached.</p>'
                }<div class="row" style="justify-content:flex-start"><button class="btn sm" data-act="verify" data-id="${
                  t.id
                }">Verify</button><button class="ghost sm" data-act="revise" data-id="${
                  t.id
                }">Request revision</button></div></div>`
            )
            .join('') || empty('Nothing is awaiting review.')
        }`
      : `<p class="mut">${
          ts.filter((x) => x.status === 'verified').length
        } tasks verified · ${
          ts.filter((x) => x.status === 'revision').length
        } need revision · ${sub.length} awaiting review</p>`
  }</div><br>
<div class="card"><h3>Project feedback</h3>${
    isT
      ? `<button class="btn sm" data-act="pfeedback" data-id="${p.id}">+ Add feedback</button>`
      : ''
  }${
    rv
      .map(
        (r) =>
          `<p style="margin-top:10px"><b>${esc(
            U(r.by).name
          )}</b> <span class="mut">${fmt(r.at)}</span><br>${esc(r.text)}</p>`
      )
      .join('') || empty('No faculty feedback yet.')
  }</div>`;
}

/* ---------- v5: faculty-wide views (teacher only) ---------- */
function scope() {
  const f = ui.pf || {};
  return allTeams().filter(
    (x) =>
      (!f.s || x.s.id === f.s) &&
      (!f.g || x.g.id === f.g) &&
      (!f.t || x.t.id === f.t)
  );
}
const sel2 = (act, k, label, opts, cur, all) =>
  `<label class="mut">${label}<select data-act="${act}" data-k="${k}"><option value="">${all}</option>${opts
    .map(
      ([v, l]) =>
        `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(
          l
        )}</option>`
    )
    .join('')}</select></label>`;
function facProjects() {
  const f = (ui.pf = ui.pf || {}),
    secs = dep().years[0].sections,
    sec = secs.find((x) => x.id === f.s),
    grp = sec && sec.groups.find((g) => g.id === f.g),
    teams = scope(),
    tids = new Set(teams.map((x) => x.t.id));
  const ps = S.projects.filter(
      (p) =>
        p.teamId &&
        tids.has(p.teamId) &&
        (!f.st || p.status === f.st) &&
        (!f.rv || rvStatus(p) === f.rv)
    ),
    none = teams.filter((x) => !S.projects.some((p) => p.teamId === x.t.id));
  return `<h2>Projects directory</h2><p class="mut">All registered projects across represented teams. Teams without registered projects show placeholders.</p><div class="row noprint" style="justify-content:flex-start;margin:14px 0">${sel2(
    'pfilter',
    's',
    'Section',
    secs.map((x) => [x.id, x.name]),
    f.s,
    'All'
  )}${sel2(
    'pfilter',
    'g',
    'CS group',
    (sec ? sec.groups : secs.flatMap((x) => x.groups)).map((g) => [
      g.id,
      g.name,
    ]),
    f.g,
    'All'
  )}${sel2(
    'pfilter',
    't',
    'Team',
    (grp ? grp.teams : sec ? sec.groups.flatMap((g) => g.teams) : []).map(
      (t) => [t.id, t.name]
    ),
    f.t,
    'All'
  )}${sel2('pfilter', 'st', 'Status', Object.entries(PST), f.st, 'All')}${sel2(
    'pfilter',
    'rv',
    'Review status',
    [
      'Awaiting review',
      'Verified',
      'Revision requested',
      'No submissions',
      'No tasks',
    ].map((x) => [x, x]),
    f.rv,
    'All'
  )}<button class="ghost sm" data-act="pfilter" data-k="reset">Clear filters</button></div>
<div class="grid g2">${
    ps
      .map((p) => {
        const x = findTeam(p.teamId),
          ts = TS(p.id),
          rv = rvStatus(p);
        return `<div class="card"><span class="badge b-${p.status}">${
          PST[p.status]
        }</span> <span class="badge b-${
          rv === 'Awaiting review'
            ? 'submitted'
            : rv === 'Verified'
            ? 'verified'
            : 'sim'
        }">${rv}</span><h3 style="margin-top:8px">${esc(
          p.name
        )}</h3><p class="mut">${
          x
            ? esc(x.s.name + ' · ' + x.g.name + ' · ' + x.t.name)
            : 'Team not set'
        }<br>Student-reported ${pct(
          ts.filter(isDone).length,
          ts.length
        )}% · Teacher-verified ${pct(
          ts.filter((t) => t.status === 'verified').length,
          ts.length
        )}%</p><button class="btn sm" data-act="open" data-id="${
          p.id
        }">Open project</button></div>`;
      })
      .join('') || empty('No projects match these filters.')
  }</div>
${
  none.length && !f.st && !f.rv
    ? `<h3 style="margin:22px 0 10px">Teams with no project details yet (${
        none.length
      })</h3><div class="grid">${none
        .slice(0, 12)
        .map(
          (x) =>
            `<div class="card sample"><b>${esc(
              x.s.name + ' · ' + x.g.name + ' · ' + x.t.name
            )}</b><p class="mut">Project details pending. Nothing is registered for this team.</p></div>`
        )
        .join('')}</div>${
        none.length > 12
          ? `<p class="mut">…and ${
              none.length - 12
            } more. Narrow the filters to see them.</p>`
          : ''
      }`
    : ''
}`;
}
function facTasks() {
  const f = (ui.tf = ui.tf || {}),
    list = S.tasks.filter(
      (t) =>
        (!f.p || t.pid === f.p) &&
        (!f.st || (f.st === 'done' ? isDone(t) : t.status === f.st))
    );
  return `<h2>Tasks across projects</h2><div class="row noprint" style="justify-content:flex-start;margin:14px 0">${sel2(
    'tfilter',
    'p',
    'Project',
    S.projects.map((p) => [p.id, p.name.split(' — ')[0]]),
    f.p,
    'All projects'
  )}${sel2(
    'tfilter',
    'st',
    'Status',
    [
      ['done', 'Completed by student'],
      ...['submitted', 'verified', 'revision', 'doing', 'todo'].map((k) => [
        k,
        ST[k],
      ]),
    ],
    f.st,
    'All'
  )}</div><div class="card" style="overflow-x:auto"><table><tr><th>Task</th><th>Project · Team</th><th>Owner</th><th>Due</th><th>Status</th><th></th></tr>${
    list
      .map((x) => {
        const p = S.projects.find((q) => q.id === x.pid),
          tm = p && p.teamId ? findTeam(p.teamId) : null;
        return `<tr><td><b>${esc(x.title)}</b>${
          x.demo ? ' <span class="badge b-sim">DEMO</span>' : ''
        }</td><td>${esc(
          p ? p.name.split(' — ')[0] : '—'
        )}<br><span class="mut">${
          tm ? esc(tm.s.name + ' · ' + tm.g.name + ' · ' + tm.t.name) : ''
        }</span></td><td>${esc(U(x.assignee).name)}</td><td>${
          x.deadline || '—'
        }</td><td>${sbadge(x)}</td><td>${
          x.status === 'submitted'
            ? `<div class="row"><button class="btn sm" data-act="verify" data-id="${x.id}">Verify</button><button class="ghost sm" data-act="revise" data-id="${x.id}">Revise</button></div>`
            : ''
        }</td></tr>`;
      })
      .join('') || `<tr><td colspan="6">${empty('No tasks match.')}</td></tr>`
  }</table></div>`;
}
function facEvidence() {
  const f = (ui.ef = ui.ef || {}),
    list = S.evidence
      .filter((e) => {
        const t = S.tasks.find((x) => x.id === e.tid);
        return t && (!f.p || t.pid === f.p) && (!f.rs || e.review === f.rs);
      })
      .sort((a, b) => b.at - a.at);
  return `<h2>Evidence across projects</h2><p class="mut">Real uploads and DEMO descriptions are labelled separately.</p><div class="row noprint" style="justify-content:flex-start;margin:14px 0">${sel2(
    'efilter',
    'p',
    'Project',
    S.projects.map((p) => [p.id, p.name.split(' — ')[0]]),
    f.p,
    'All projects'
  )}${sel2(
    'efilter',
    'rs',
    'Review',
    [
      ['pending', 'Pending'],
      ['accepted', 'Accepted'],
      ['revision', 'Revision requested'],
    ],
    f.rs,
    'All'
  )}</div><div class="grid g2">${
    list.map(evCard).join('') || empty('No evidence matches.')
  }</div>`;
}
function facReview() {
  const gs = S.projects
    .map((p) => ({ p, sub: TS(p.id).filter((t) => t.status === 'submitted') }))
    .filter((g) => g.sub.length);
  return `<h2>Review queue</h2><p class="mut">Submissions awaiting faculty attention across all represented teams. Items tagged DEMO are demonstration records.</p><br>${
    gs
      .map(({ p, sub }) => {
        const tm = p.teamId ? findTeam(p.teamId) : null;
        return `<h3 style="margin-top:14px">${esc(p.name)} <span class="mut">${
          tm ? esc(tm.s.name + ' · ' + tm.g.name + ' · ' + tm.t.name) : ''
        } · ${sub.length} awaiting</span></h3>${sub
          .map(
            (t) =>
              `<div class="card" style="margin-bottom:12px"><b>${esc(
                t.title
              )}</b> ${
                t.demo ? '<span class="badge b-sim">DEMO DATA</span>' : ''
              }<p class="mut">${esc(U(t.assignee).name)}${
                t.deadline ? ' · due ' + t.deadline : ''
              }</p>${
                S.evidence
                  .filter((e) => e.tid === t.id)
                  .map(evCard)
                  .join('') || '<p class="mut">No evidence attached.</p>'
              }<div class="row" style="justify-content:flex-start"><button class="btn sm" data-act="verify" data-id="${
                t.id
              }">Verify</button><button class="ghost sm" data-act="revise" data-id="${
                t.id
              }">Request revision</button></div></div>`
          )
          .join('')}`;
      })
      .join('') || empty('Nothing is awaiting review.')
  }`;
}
function facAnalytics() {
  const secs = dep().years[0].sections,
    row = (ps) => {
      const ts = ps.flatMap((p) => TS(p.id));
      return [
        ps.length,
        ts.length,
        pct(ts.filter(isDone).length, ts.length),
        pct(ts.filter((t) => t.status === 'verified').length, ts.length),
        ts.filter((t) => t.status === 'submitted').length,
      ];
    },
    all = row(S.projects);
  const pr = S.projects
    .map((p) => {
      const x = p.teamId ? findTeam(p.teamId) : null,
        r = row([p]);
      return `<tr><td>${esc(p.name.split(' — ')[0])}</td><td>${
        x ? esc(x.s.name + ' · ' + x.g.name + ' · ' + x.t.name) : '—'
      }</td><td>${
        PST[p.status]
      }</td><td style="color:var(--ok);font-weight:700">${r[2]}%</td><td>${
        r[3]
      }%</td><td>${
        r[4]
      }</td><td><button class="ghost sm" data-act="open" data-id="${
        p.id
      }">Drill down</button></td></tr>`;
    })
    .join('');
  const sr = secs
    .map((s) => {
      const tids = s.groups.flatMap((g) => g.teams.map((t) => t.id)),
        ps = S.projects.filter((p) => tids.includes(p.teamId)),
        r = row(ps);
      return `<tr><td>${esc(s.name)}</td><td>${r[0]}</td><td>${r[1]}</td><td>${
        ps.length ? r[2] + '%' : '—'
      }</td><td>${ps.length ? r[3] + '%' : '—'}</td><td>${r[4]}</td></tr>`;
    })
    .join('');
  return `<h2>Faculty-wide analytics</h2><p class="mut">Calculated from registered projects. Sections with no registered projects show a dash. DEMO tasks count as student-reported and awaiting review, never as teacher-verified.</p><br><div class="grid"><div class="card stat"><b>${
    all[0]
  }</b><span>Registered projects</span></div><div class="card stat"><b>${
    all[1]
  }</b><span>Tasks</span></div><div class="card stat"><b style="color:var(--ok)">${
    all[2]
  }%</b><span>Student-reported completion</span></div><div class="card stat"><b>${
    all[3]
  }%</b><span>Teacher-verified</span></div><div class="card stat"><b style="color:var(--warn)">${
    all[4]
  }</b><span>Awaiting review</span></div></div><br><div class="card" style="overflow-x:auto"><h3>Section comparison</h3><table><tr><th>Section</th><th>Projects</th><th>Tasks</th><th>Student-reported</th><th>Verified</th><th>Awaiting</th></tr>${sr}</table></div><br><div class="card" style="overflow-x:auto"><h3>Project and team drill-down</h3><table><tr><th>Project</th><th>Team</th><th>Status</th><th>Student-reported</th><th>Verified</th><th>Awaiting</th><th></th></tr>${
    pr || '<tr><td colspan="7">No projects.</td></tr>'
  }</table></div>`;
}
function facReports() {
  const f = (ui.rf = ui.rf || {}),
    secs = dep().years[0].sections,
    sec = secs.find((x) => x.id === f.s),
    grp = sec && sec.groups.find((g) => g.id === f.g),
    tm = grp && grp.teams.find((t) => t.id === f.t),
    ps = tm ? teamProjects(tm.id) : [],
    p = ps.find((x) => x.id === f.p),
    mem = p ? p.members : [];
  return `<div class="top noprint"><h2>Reports</h2>${
    p && f.u
      ? `<button class="btn" onclick="print()">Print report</button>`
      : ''
  }</div><div class="row noprint" style="justify-content:flex-start;margin-bottom:16px">${sel2(
    'rfilter',
    's',
    'Section',
    secs.map((x) => [x.id, x.name]),
    f.s,
    'Choose…'
  )}${sel2(
    'rfilter',
    'g',
    'CS group',
    sec ? sec.groups.map((g) => [g.id, g.name]) : [],
    f.g,
    'Choose…'
  )}${sel2(
    'rfilter',
    't',
    'Team',
    grp ? grp.teams.map((t) => [t.id, t.name]) : [],
    f.t,
    'Choose…'
  )}${sel2(
    'rfilter',
    'p',
    'Project',
    ps.map((x) => [x.id, x.name.split(' — ')[0]]),
    f.p,
    'Choose…'
  )}${sel2(
    'rfilter',
    'u',
    'Student',
    mem.map((x) => [x, U(x).name]),
    f.u,
    'Choose…'
  )}</div>${
    p && f.u && mem.includes(f.u)
      ? reportCard(p, f.u)
      : `<div class="card empty"><h3>Choose a section, group, team, project and student</h3><p class="mut">${
          tm && !ps.length
            ? 'This team has no registered project yet.'
            : 'The detailed report appears once a student is selected.'
        }</p></div>`
  }`;
}

/* ---------- Rendering ---------- */
const V = {
  dashboard,
  portfolio: () => {
    const m = myTeam();
    if (!m) return empty('You are not in a team in this demo.');
    const n = ui.nav;
    if (n.lvl === 'project') {
      const pr = S.projects.find((x) => x.id === n.pr);
      return (
        crumbs() +
        `<button class="ghost sm noprint" data-act="back">← Back</button>` +
        (pr ? projectView(pr) : empty('Project not found.'))
      );
    }
    return crumbs() + teamView(m.t);
  },
  projects,
  tasks: () => (me().role === 'teacher' ? facTasks() : tasks()),
  evidence: () => (me().role === 'teacher' ? facEvidence() : evidencePage()),
  review: () => facReview(),
  analytics: () => (me().role === 'teacher' ? facAnalytics() : analytics()),
  reports: () => (me().role === 'teacher' ? facReports() : reports()),
  integrations,
};
function render() {
  save();
  if (!ui.nav) ui.nav = { lvl: 'org' };
  const NEED = [
    'tasks',
    'evidence',
    'review',
    'analytics',
    'reports',
    'integrations',
  ];
  let b = '';
  if (S.me) {
    try {
      b =
        NEED.includes(ui.view) && !P()
          ? empty('No project available for this account yet.')
          : V[ui.view]();
    } catch (e) {
      console.error(e);
      b = `<div class="card"><h3>Something went wrong</h3><p class="mut">${esc(
        e.message
      )}</p></div>`;
    }
  }
  $('#app').innerHTML = S.me ? shell(b) : landing();
  tick();
}
function tick() {
  const c = $('#clk'),
    t = S.timer;
  if (c && t) {
    const ms = t.acc + (t.run ? Date.now() - t.at : 0),
      s = Math.floor(ms / 1e3);
    c.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(
      s % 60
    ).padStart(2, '0')}`;
  }
}
setInterval(tick, 1000);
const closeM = () => $('#modal').classList.remove('on');
function form(title, fields, ok, extra = '') {
  $(
    '#modal'
  ).innerHTML = `<div class="box"><h3>${title}</h3><form id="f" novalidate>${fields
    .map(
      (f) =>
        `<label>${f.l}${
          f.t === 'select'
            ? `<select name="${f.n}" ${f.ch ? `data-act="${f.ch}"` : ''}>${f.o
                .map(
                  ([v, l]) =>
                    `<option value="${esc(v)}" ${
                      v == f.v ? 'selected' : ''
                    }>${esc(l)}</option>`
                )
                .join('')}</select>`
            : f.t === 'textarea'
            ? `<textarea name="${f.n}" rows="3">${esc(f.v)}</textarea>`
            : `<input name="${f.n}" type="${f.t || 'text'}" value="${esc(
                f.v
              )}" ${
                f.t === 'file'
                  ? 'accept="image/*,video/*,.pdf,.ppt,.pptx,.doc,.docx,.txt"'
                  : ''
              }>`
        }</label>`
    )
    .join(
      ''
    )}${extra}<p class="err" id="err"></p><div class="row"><button type="button" class="ghost" data-act="close">Cancel</button><button class="btn">Save</button></div></form></div>`;
  $('#modal').classList.add('on');
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    const v = {},
      el = e.target.elements;
    for (const f of fields)
      v[f.n] =
        f.t === 'file' ? el[f.n].files[0] : String(el[f.n].value || '').trim();
    const er = await ok(v);
    if (er) $('#err').textContent = er;
    else {
      closeM();
      render();
    }
  };
}
const mem = (p) => p.members.map((m) => [m, U(m).name]);
function taskForm(t) {
  const p = P(),
    n = !t;
  t = t || {
    title: '',
    skill: SKILLS[0],
    diff: 2,
    assignee: p.members[0],
    deadline: '',
    status: 'todo',
  };
  if (!p.members.length) return toast('Add team members first');
  form(
    n ? 'New task' : 'Edit task',
    [
      { n: 'title', l: 'Title', v: t.title },
      {
        n: 'skill',
        l: 'Skill needed',
        t: 'select',
        o: SKILLS.map((s) => [s, s]),
        v: t.skill,
      },
      {
        n: 'diff',
        l: 'Difficulty',
        t: 'select',
        o: [
          [1, '1 – Easy'],
          [2, '2 – Medium'],
          [3, '3 – Hard'],
        ],
        v: t.diff,
      },
      { n: 'assignee', l: 'Assign to', t: 'select', o: mem(p), v: t.assignee },
      { n: 'deadline', l: 'Deadline', t: 'date', v: t.deadline },
    ],
    (v) => {
      if (v.title.length < 3)
        return 'Enter a task title (at least 3 characters).';
      if (!v.deadline) return 'Choose a deadline.';
      if (n) {
        S.tasks.push({
          id: uid(),
          pid: p.id,
          title: v.title,
          skill: v.skill,
          diff: +v.diff,
          assignee: v.assignee,
          deadline: v.deadline,
          status: 'todo',
          feedback: '',
        });
        log(`created task "${v.title}" for ${U(v.assignee).name}`);
      } else {
        Object.assign(t, {
          title: v.title,
          skill: v.skill,
          diff: +v.diff,
          assignee: v.assignee,
          deadline: v.deadline,
        });
        log(`edited task "${v.title}"`);
      }
    },
    `<button type="button" class="ghost sm" data-act="suggest" data-id="${
      n ? '' : t.id
    }">✨ Suggest best assignee</button><div id="why" class="note" style="display:none;margin-top:10px"></div>`
  );
}
const EVK = [
    'Screenshot',
    'Screen recording',
    'PDF document',
    'Presentation file',
    'Supporting document',
    'Project link',
    'GitHub link',
    'Work description',
    'Interview notes',
  ],
  NEEDF = [
    'Screenshot',
    'Screen recording',
    'PDF document',
    'Presentation file',
    'Supporting document',
  ];
function takeFile(r, file) {
  BLOBS[r.id] = URL.createObjectURL(file);
  r.file = file.name;
  r.mime = file.type || '';
  if (file.size > 600e3) return Promise.resolve();
  return new Promise((res) => {
    const f = new FileReader();
    f.onload = () => {
      r.data = f.result;
      res();
    };
    f.onerror = () => res();
    f.readAsDataURL(file);
  });
}
function addEvidence(t) {
  form(
    'Submit evidence',
    [
      { n: 'title', l: 'Evidence title', v: '' },
      {
        n: 'kind',
        l: 'Type',
        t: 'select',
        o: EVK.map((x) => [x, x]),
        v: 'Work description',
      },
      { n: 'text', l: 'Description', t: 'textarea', v: '' },
      { n: 'url', l: 'Link (optional)', v: '' },
      {
        n: 'file',
        l: 'File: screenshot, recording, PDF, slides or document',
        t: 'file',
      },
    ],
    async (v) => {
      if (v.title.length < 3)
        return 'Enter an evidence title (at least 3 characters).';
      if (v.text.length < 5)
        return 'Describe the work in at least 5 characters.';
      if (v.url && !/^https?:\/\/\S+\.\S+/.test(v.url))
        return 'Links must start with http:// or https://';
      if (v.kind === 'GitHub link' && !/github\.com/.test(v.url))
        return 'Add a github.com link for GitHub evidence.';
      if (NEEDF.includes(v.kind) && !v.file && !v.url)
        return 'Attach a file or add a link for this type.';
      if (v.file && v.file.size > 100e6) return 'File must be under 100 MB.';
      const r = {
        id: uid(),
        tid: t.id,
        uid: S.me,
        title: v.title,
        kind: v.kind,
        text: v.text,
        url: v.url,
        img: '',
        file: '',
        mime: '',
        data: '',
        at: Date.now(),
        sim: false,
        review: 'pending',
      };
      if (v.file) await takeFile(r, v.file);
      S.evidence.push(r);
      log(`submitted ${v.kind.toLowerCase()} "${v.title}" for "${t.title}"`);
      if (t.status === 'todo') t.status = 'doing';
    }
  );
}
function stopTimer() {
  const t = S.timer;
  if (!t) return;
  const ms = t.acc + (t.run ? Date.now() - t.at : 0);
  if (ms > 1000) {
    S.sessions.push({
      id: uid(),
      tid: t.tid,
      uid: t.uid,
      start: t.start,
      end: Date.now(),
      ms,
    });
    log(`worked ${hrs(ms)} on "${S.tasks.find((x) => x.id === t.tid)?.title}"`);
  }
  S.timer = null;
}

/* ---------- Events ---------- */
const A = {
  started() {
    form(
      'Choose a demo account',
      [
        {
          n: 'u',
          l: 'Sign in as',
          t: 'select',
          o: S.users.map((u) => [u.id, `${u.name} (${u.role})`]),
          v: 'yashit',
        },
      ],
      (v) => {
        S.me = v.u;
        ui.view = 'dashboard';
        ui.nav = { lvl: 'org' };
        ui.pid = (vis().find((p) => p.status === 'ongoing') || vis()[0])?.id;
      }
    );
  },
  login(el) {
    S.me = el.dataset.id;
    ui.view = 'dashboard';
    ui.nav = { lvl: 'org' };
    ui.pid = (vis().find((p) => p.status === 'ongoing') || vis()[0])?.id;
    render();
  },
  logout() {
    stopTimer();
    S.me = null;
    render();
  },
  reset() {
    localStorage.removeItem(K);
    S = seed();
    ui.pid = S.projects[0]?.id;
    render();
    toast('Demo data reset');
  },
  nav(el) {
    ui.view = el.dataset.id;
    if (ui.view === 'dashboard') ui.nav = { lvl: 'org' };
    if (ui.view === 'portfolio') ui.nav = { lvl: 'team', t: myTeam()?.t.id };
    render();
  },
  close: closeM,
  mine() {
    ui.mine = !ui.mine;
    render();
  },
  proj(el) {
    ui.pid = el.value;
    render();
  },
  rep(el) {
    ui.rep = el.value;
    render();
  },
  open(el) {
    const p = S.projects.find((x) => x.id === el.dataset.id);
    if (!p) return;
    ui.pid = p.id;
    ui.ptab = 'overview';
    const x = p.teamId && findTeam(p.teamId);
    ui.nav = x
      ? { lvl: 'project', y: x.y.id, s: x.s.id, g: x.g.id, t: x.t.id, pr: p.id }
      : { lvl: 'project', pr: p.id };
    ui.view = me().role === 'teacher' ? 'dashboard' : 'portfolio';
    render();
  },
  newproj(el) {
    const tid =
        el?.dataset?.id ||
        (me().role === 'teacher' ? ui.nav.t : myTeam()?.t.id),
      x = tid && findTeam(tid);
    if (!x) {
      toast('Open a team first to create a project for it');
      return;
    }
    form(
      'Create project for ' + x.t.name,
      [
        { n: 'name', l: 'Project title', v: '' },
        { n: 'desc', l: 'Description', t: 'textarea', v: '' },
        {
          n: 'type',
          l: 'Project category',
          t: 'select',
          o: Object.entries(TYPES),
          v: 'software',
        },
        {
          n: 'status',
          l: 'Status',
          t: 'select',
          o: Object.entries(PST),
          v: 'upcoming',
        },
        { n: 'start', l: 'Start date', t: 'date', v: '' },
        { n: 'deadline', l: 'Deadline', t: 'date', v: '' },
        {
          n: 'mem',
          l:
            'Team members, comma-separated (blank = whole team). Team: ' +
            x.t.members.map((m) => m.name).join(', '),
          v: '',
        },
      ],
      (v) => {
        if (v.name.length < 3)
          return 'Enter a project title (at least 3 characters).';
        if (!v.deadline) return 'Choose a deadline.';
        if (v.start && v.deadline < v.start)
          return 'The deadline cannot be before the start date.';
        const names = v.mem
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean),
          picked = names.length ? [] : x.t.members.slice();
        for (const n of names) {
          const m = x.t.members.find(
            (q) => q.name.toLowerCase() === n.toLowerCase()
          );
          if (!m) return `"${n}" is not a member of ${x.t.name}.`;
          picked.push(m);
        }
        const p = {
          id: uid(),
          name: v.name,
          type: v.type,
          cat: TYPES[v.type],
          status: v.status,
          teamId: x.t.id,
          desc: v.desc || 'No description yet.',
          start: v.start,
          deadline: v.deadline,
          members: picked.filter((m) => m.uid).map((m) => m.uid),
          files: [],
          reported: v.status === 'completed',
          verified: false,
        };
        S.projects.push(p);
        ui.pid = p.id;
        log(`created project "${v.name}"`);
      }
    );
  },
  addmember(el) {
    const p = S.projects.find((x) => x.id === el.dataset.id),
      opts = S.users.filter(
        (u) => u.role === 'student' && !p.members.includes(u.id)
      );
    form(
      'Add team member',
      [
        {
          n: 'u',
          l: 'Student',
          t: 'select',
          o: [
            ...opts.map((u) => [u.id, u.name]),
            ['new', '+ Add a new student'],
          ],
          v: opts[0]?.id || 'new',
        },
        { n: 'name', l: 'New student name (only if adding new)', v: '' },
        {
          n: 'skills',
          l: 'Skills for new student',
          t: 'select',
          o: SKILLS.map((s) => [s, s]),
          v: 'programming',
        },
      ],
      (v) => {
        if (v.u === 'new') {
          if (v.name.length < 2) return "Enter the new student's name.";
          const u = {
            id: uid(),
            name: v.name,
            role: 'student',
            title: 'Team member',
            skills: [v.skills],
          };
          S.users.push(u);
          p.members.push(u.id);
        } else p.members.push(v.u);
        log(`added a member to "${p.name}"`);
      }
    );
  },
  delproj(el) {
    if (confirm('Delete this project and its tasks?')) {
      const id = el.dataset.id;
      S.projects = S.projects.filter((p) => p.id !== id);
      S.tasks = S.tasks.filter((t) => t.pid !== id);
      ui.pid = S.projects[0]?.id;
      render();
    }
  },
  newtask() {
    taskForm();
  },
  edittask(el) {
    taskForm(S.tasks.find((t) => t.id === el.dataset.id));
  },
  deltask(el) {
    if (confirm('Delete this task?')) {
      S.tasks = S.tasks.filter((t) => t.id !== el.dataset.id);
      render();
    }
  },
  suggest(el) {
    const f = $('#f').elements,
      r = recommend(P().id, f.skill.value, +f.diff.value, el.dataset.id),
      w = $('#why');
    f.assignee.value = r[0].id;
    w.style.display = 'block';
    w.innerHTML = `<b>Recommended: ${esc(U(r[0].id).name)}</b><br>${r
      .map((x) => esc(x.why))
      .join(
        '<br>'
      )}<br><span class="mut">You can still change the assignee manually.</span>`;
  },
  start(el) {
    const t = S.tasks.find((x) => x.id === el.dataset.id);
    stopTimer();
    S.timer = {
      tid: t.id,
      uid: S.me,
      start: Date.now(),
      at: Date.now(),
      acc: 0,
      run: true,
    };
    if (t.status === 'todo') t.status = 'doing';
    log(`started a work session on "${t.title}"`);
    render();
  },
  pause() {
    const t = S.timer;
    if (t.run) {
      t.acc += Date.now() - t.at;
      t.run = false;
    } else {
      t.at = Date.now();
      t.run = true;
    }
    render();
  },
  stop() {
    stopTimer();
    render();
    toast('Session saved');
  },
  evid(el) {
    addEvidence(S.tasks.find((x) => x.id === el.dataset.id));
  },
  submit(el) {
    const t = S.tasks.find((x) => x.id === el.dataset.id);
    if (!S.evidence.some((e) => e.tid === t.id)) {
      toast('Add at least one evidence record first');
      return;
    }
    t.status = 'submitted';
    t.done = true;
    log(`submitted "${t.title}" for review`);
    render();
    toast('Sent to teacher');
  },
  verify(el) {
    const t = S.tasks.find((x) => x.id === el.dataset.id);
    form(
      'Verify task',
      [{ n: 'fb', l: 'Feedback (optional)', t: 'textarea', v: '' }],
      (v) => {
        t.status = 'verified';
        t.done = true;
        t.feedback = v.fb;
        log(`verified "${t.title}"`);
      }
    );
  },
  revise(el) {
    const t = S.tasks.find((x) => x.id === el.dataset.id);
    form(
      'Request revision',
      [{ n: 'fb', l: 'What should change?', t: 'textarea', v: '' }],
      (v) => {
        if (v.fb.length < 5) return 'Explain what needs to change.';
        t.status = 'revision';
        t.done = false;
        t.feedback = v.fb;
        log(`requested a revision on "${t.title}"`);
      }
    );
  },
  go(el) {
    const l = el.dataset.l,
      isT = me().role === 'teacher';
    ui.nav.lvl = l;
    if (KEYOF[l] && el.dataset.v !== undefined) ui.nav[KEYOF[l]] = el.dataset.v;
    if (!isT && l === 'team') ui.nav.t = myTeam()?.t.id;
    if (l === 'project') {
      ui.pid = el.dataset.v;
      ui.ptab = 'overview';
    }
    ui.view = isT ? 'dashboard' : 'portfolio';
    render();
  },
  back() {
    const i = L.indexOf(ui.nav.lvl);
    ui.nav.lvl = L[Math.max(me().role === 'teacher' ? 0 : 4, i - 1)];
    render();
  },
  setst(el) {
    const p = S.projects.find((x) => x.id === el.dataset.id);
    if (!p || !canSee(p)) return;
    const v = el.tagName === 'SELECT' ? el.value : el.dataset.v;
    p.status = v;
    p.reported = v === 'completed';
    p.verified = false;
    log(`changed "${p.name}" to ${PST[v]}`);
    render();
    toast(`Moved to ${PST[v]}`);
  },
  verifyproj(el) {
    if (me().role !== 'teacher') return;
    const p = S.projects.find((x) => x.id === el.dataset.id);
    if (p.status !== 'completed') return;
    p.verified = !p.verified;
    log(`${p.verified ? 'verified' : 'unverified'} project "${p.name}"`);
    render();
  },
  attach(el) {
    const p = S.projects.find((x) => x.id === el.dataset.id);
    form(
      'Attach presentation or file',
      [{ n: 'file', l: 'File (slides, PDF, document, video)', t: 'file' }],
      async (v) => {
        if (!v.file) return 'Choose a file to attach.';
        if (v.file.size > 100e6) return 'File must be under 100 MB.';
        const r = {
          id: uid(),
          by: S.me,
          at: Date.now(),
          data: '',
          mime: '',
          file: '',
        };
        await takeFile(r, v.file);
        p.files.push(r);
        log(`attached "${r.file}" to "${p.name}"`);
      }
    );
  },
  pfprev(el) {
    const p = S.projects.find((x) => x.id === el.dataset.pid),
      r = p.files.find((x) => x.id === el.dataset.id);
    showPreview(r.file, r.mime, srcOf(r), r.file);
  },
  preview(el) {
    const e = S.evidence.find((x) => x.id === el.dataset.id);
    showPreview(
      e.title || e.kind,
      e.mime || (e.img ? 'image/*' : ''),
      srcOf(e),
      e.file
    );
  },
  upev() {
    const p = P(),
      m = TS(p.id).filter(
        (t) => t.assignee === S.me && t.status !== 'verified'
      );
    if (!m.length) {
      toast('You have no open task in this project');
      return;
    }
    form(
      'Choose task',
      [
        {
          n: 't',
          l: 'Task',
          t: 'select',
          o: m.map((x) => [x.id, x.title]),
          v: m[0].id,
        },
      ],
      (v) => {
        setTimeout(() => addEvidence(S.tasks.find((x) => x.id === v.t)), 0);
      }
    );
  },
  evrev(el) {
    if (me().role !== 'teacher') return;
    const e = S.evidence.find((x) => x.id === el.dataset.id);
    e.review = el.dataset.v;
    log(`marked evidence "${e.title}" as ${e.review}`);
    render();
    toast('Evidence review updated');
  },
  grade(el) {
    if (me().role !== 'teacher') return;
    const k = el.dataset.p + '|' + el.dataset.u,
      g = S.grades[k] || {};
    form(
      'Grade for ' + U(el.dataset.u).name,
      [
        { n: 'grade', l: 'Grade (e.g. A or 8/10)', v: g.grade || '' },
        {
          n: 'state',
          l: 'Grade status',
          t: 'select',
          o: [
            ['draft', 'Draft feedback'],
            ['sample', 'Sample grade (demonstration only)'],
            ['final', 'Finalized faculty evaluation'],
          ],
          v: g.state || 'draft',
        },
        {
          n: 'remarks',
          l: 'Remarks (optional)',
          t: 'textarea',
          v: g.remarks || '',
        },
      ],
      (v) => {
        if (v.grade.length > 20) return 'Grade must be under 20 characters.';
        if (!v.grade && !v.remarks) delete S.grades[k];
        else
          S.grades[k] = {
            grade: v.grade,
            state: v.state,
            remarks: v.remarks,
            by: S.me,
            at: Date.now(),
          };
        log(`updated the grade for ${U(el.dataset.u).name}`);
      }
    );
  },
  editteam(el) {
    if (me().role !== 'teacher') return;
    const t = findTeam(el.dataset.id).t;
    form(
      'Edit ' + t.name,
      [
        {
          n: 'names',
          l: 'Member names (comma-separated)',
          t: 'textarea',
          v: t.members.map((m) => m.name).join(', '),
        },
        { n: 'note', l: 'Note (e.g. fourth member pending)', v: t.note || '' },
      ],
      (v) => {
        const nm = v.names
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean);
        if (nm.length > 8) return 'A team can have at most 8 members.';
        if (nm.some((a) => a.length < 2 || a.length > 40))
          return 'Each name must be 2 to 40 characters.';
        t.members = nm.map(
          (a) =>
            t.members.find((m) => m.name.toLowerCase() === a.toLowerCase()) || {
              name: a,
            }
        );
        t.note = v.note;
        log(`edited the members of ${t.name}`);
      }
    );
  },
  reviewq(el) {
    const ps = teamProjects(el.dataset.id);
    ui.pid = (
      ps.find((p) => p.status === 'ongoing') ||
      ps[0] || { id: ui.pid }
    ).id;
    ui.view = 'review';
    render();
  },
  opentasks(el) {
    ui.pid = el.dataset.id;
    ui.view = 'tasks';
    render();
  },
  pfilter(el) {
    const f = (ui.pf = ui.pf || {}),
      k = el.dataset.k;
    if (k === 'reset') ui.pf = {};
    else {
      f[k] = el.value;
      if (k === 's') {
        f.g = '';
        f.t = '';
      }
      if (k === 'g') f.t = '';
    }
    render();
  },
  tfilter(el) {
    (ui.tf = ui.tf || {})[el.dataset.k] = el.value;
    render();
  },
  efilter(el) {
    (ui.ef = ui.ef || {})[el.dataset.k] = el.value;
    render();
  },
  rfilter(el) {
    const f = (ui.rf = ui.rf || {}),
      o = ['s', 'g', 't', 'p', 'u'],
      k = el.dataset.k;
    f[k] = el.value;
    o.slice(o.indexOf(k) + 1).forEach((x) => {
      f[x] = '';
    });
    render();
  },
  markdone(el) {
    const t = S.tasks.find((x) => x.id === el.dataset.id);
    if (!t || t.assignee !== S.me) return;
    t.done = true;
    log(`marked "${t.title}" as completed by the student`);
    render();
    toast('Marked as completed. Submit it for faculty review when ready.');
  },
  editest(el) {
    const p = S.projects.find((x) => x.id === el.dataset.id);
    form(
      'Edit demo estimate',
      [
        {
          n: 'v',
          l: 'Demo estimate in % (0 to 100, illustrative, not teacher-verified)',
          t: 'number',
          v: p.estimate || 0,
        },
      ],
      (v) => {
        const n = +v.v;
        if (v.v === '' || isNaN(n) || n < 0 || n > 100)
          return 'Enter a number from 0 to 100.';
        p.estimate = Math.round(n);
        log(`edited the demo estimate for "${p.name}"`);
      }
    );
  },
  editsample(el) {
    const p = S.projects.find((x) => x.id === el.dataset.id),
      sh = (S.sampleHours && S.sampleHours[p.id]) || {};
    form(
      'Edit sample hours (illustrative)',
      p.members.map((m) => ({
        n: m,
        l: U(m).name + ' (hours)',
        t: 'number',
        v: (sh[m] || {}).h || 0,
      })),
      (v) => {
        for (const m of p.members) {
          const n = +v[m];
          if (v[m] === '' || isNaN(n) || n < 0 || n > 200)
            return `Enter 0 to 200 hours for ${U(m).name}.`;
        }
        const o = ((S.sampleHours = S.sampleHours || {})[p.id] =
          S.sampleHours[p.id] || {});
        p.members.forEach((m) => {
          o[m] = Object.assign(
            { tasks: '', desc: 'Edited sample record' },
            o[m] || {},
            { h: +v[m] }
          );
        });
        log(`edited sample hours for "${p.name}"`);
      }
    );
  },
  sessions(el) {
    const p = S.projects.find((x) => x.id === el.dataset.p),
      m = el.dataset.u,
      sh = sampleH(p.id, m),
      ids = TS(p.id).map((t) => t.id),
      real = S.sessions.filter((x) => x.uid === m && ids.includes(x.tid));
    $(
      '#modal'
    ).innerHTML = `<div class="box" style="width:min(560px,100%)"><h3>${esc(
      U(m).name
    )} · work sessions</h3><p><span class="badge b-sim">SAMPLE DATA</span></p>${
      sh
        ? `<p>${sh.h} h illustrative · ${esc(
            sh.desc
          )}<br><span class="mut">Linked work: ${esc(
            sh.tasks
          )}. No real timestamps.</span></p>`
        : empty('No sample record.')
    }<p style="margin-top:12px"><span class="badge b-real">ACTUALLY TRACKED</span></p>${
      real
        .map(
          (x) =>
            `<p>${hrs(x.ms)} · ${esc(
              (S.tasks.find((t) => t.id === x.tid) || {}).title || ''
            )}<br><span class="mut">${fmt(x.start)} to ${fmt(x.end)}</span></p>`
        )
        .join('') ||
      empty(
        'No timer sessions recorded yet. Use the Work Timer on the Tasks tab.'
      )
    }<div class="row" style="margin-top:14px"><button class="ghost" data-act="close">Close</button></div></div>`;
    $('#modal').classList.add('on');
  },
  editev(el) {
    const e = S.evidence.find((x) => x.id === el.dataset.id);
    if (!e || !e.demo || (me().role !== 'teacher' && e.uid !== S.me)) return;
    form(
      'Edit sample evidence description',
      [
        {
          n: 'text',
          l: 'Description (stays labelled DEMO)',
          t: 'textarea',
          v: e.text,
        },
      ],
      (v) => {
        if (v.text.length < 5) return 'Write at least 5 characters.';
        e.text = v.text;
        log('edited a sample evidence description');
      }
    );
  },
  ptab(el) {
    ui.ptab = el.dataset.v;
    render();
  },
  pfeedback(el) {
    if (me().role !== 'teacher') return;
    const p = S.projects.find((x) => x.id === el.dataset.id);
    form(
      'Add feedback on ' + p.name,
      [{ n: 'text', l: 'Feedback for the team', t: 'textarea', v: '' }],
      (v) => {
        if (v.text.length < 5)
          return 'Write at least 5 characters of feedback.';
        (p.reviews = p.reviews || []).push({
          id: uid(),
          by: S.me,
          at: Date.now(),
          text: v.text,
        });
        log(`added feedback on "${p.name}"`);
      }
    );
  },
  simgh() {
    const p = P(),
      u = me();
    if (u.role !== 'student') {
      toast('Sign in as a student to simulate integration activity');
      return;
    }
    const t = TS(p.id).find(
      (x) => x.assignee === S.me && x.status !== 'verified'
    );
    if (!t) {
      toast('You have no open task in this project');
      return;
    }
    [
      'Commit: update dashboard layout',
      'Pull request: improve evidence form validation',
      'Issue closed: fix report print layout',
    ].forEach((x, i) => {
      S.evidence.push({
        id: uid(),
        tid: t.id,
        uid: S.me,
        kind: 'GitHub link',
        text: x,
        url: 'https://github.com/example/syncup',
        img: '',
        at: Date.now() - i * 36e5,
        sim: true,
      });
      S.activity.push({
        at: Date.now() - i * 36e5,
        uid: S.me,
        text: `pushed to GitHub: ${x}`,
        sim: true,
      });
    });
    render();
    toast('Simulated GitHub activity added to "' + t.title + '"');
  },
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el && el.tagName !== 'SELECT' && A[el.dataset.act]) {
    e.preventDefault();
    A[el.dataset.act](el);
  }
});
document.addEventListener('change', (e) => {
  if (
    e.target.tagName === 'SELECT' &&
    e.target.dataset.act &&
    A[e.target.dataset.act]
  )
    A[e.target.dataset.act](e.target);
});
document.addEventListener('keydown', (e) => {
  if (
    e.key === 'Enter' &&
    e.target.classList &&
    e.target.classList.contains('tile')
  )
    e.target.click();
});
render();
