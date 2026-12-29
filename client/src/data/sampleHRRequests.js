import { PUBLISHED_POLICY_EXAMPLES } from './policies.js';
import { requestSummary, workRecordsById } from './sampleHR.js';

const maya = workRecordsById.get('sample-person-maya-chen');
const elliot = workRecordsById.get('sample-person-elliot-reed');
const jordan = workRecordsById.get('sample-person-jordan-vale');
const valentina = workRecordsById.get('sample-person-valentina-santos-rivera');
const amir = workRecordsById.get('sample-person-amir-patel');
const ava = workRecordsById.get('sample-person-ava-reyes');
const remoteWorkPolicy = PUBLISHED_POLICY_EXAMPLES.find(policy => policy.id === 'p2');

const categories = {
  documents: 'Employment documents',
  holidays: 'Holiday calendar',
  leave: 'Leave balance',
  policies: 'Policy guidance',
};

export const requestCategoryOptions = ['All categories', ...Object.values(categories)];
export const requestStatusOptions = ['All statuses', 'New', 'In review', 'Closed'];

function decemberUpdate(day, title, description) {
  return { date: `2026-12-${day}`, dateLabel: `${day} Dec 2026`, title, description };
}

const openCaseDetails = {
  'HR-1218': {
    requester: valentina.name, category: categories.documents, owner: 'People Operations intake',
    timeline: [
      decemberUpdate(17, 'Request received', 'Valentina requested a standard certificate confirming her job title and start date.'),
      decemberUpdate(18, 'Routed to intake', 'The request entered the employment documents queue for review.'),
    ],
  },
  'HR-1217': {
    requester: elliot.name, category: categories.holidays, owner: maya.name,
    timeline: [
      decemberUpdate(16, 'Request received', 'Elliot asked which December office closures are listed in the holiday calendar.'),
      decemberUpdate(17, 'Review started', 'People Operations began checking the published Manila office schedule.'),
      decemberUpdate(18, 'Calendar confirmed', 'The published dates matched the office schedule. Guidance on where to find the calendar is pending.'),
    ],
  },
  'HR-1216': {
    requester: ava.name, category: categories.leave, owner: jordan.name,
    timeline: [
      decemberUpdate(15, 'Request received', 'Ava requested an explanation of how approved leave hours appear in the balance summary.'),
      decemberUpdate(16, 'Review started', 'People Operations identified the approved-hours and available-hours labels relevant to the question.'),
    ],
  },
};

export const hrRequestCases = [
  ...requestSummary.cases.map(request => ({ ...request, ...openCaseDetails[request.id] })),
  {
    id: 'HR-1215', subject: `${remoteWorkPolicy.title} reference`, status: 'Closed',
    requester: amir.name, category: categories.policies, owner: maya.name,
    timeline: [
      decemberUpdate(14, 'Request received', `Amir asked where to find the ${remoteWorkPolicy.title} for his team.`),
      decemberUpdate(15, 'Policy reference shared', `People Operations identified ${remoteWorkPolicy.version} in the Employee policy library as the current version for ${remoteWorkPolicy.audience}.`),
      decemberUpdate(16, 'Case closed', 'Amir confirmed that the policy reference answered his question.'),
    ],
  },
];
