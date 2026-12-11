// FAKE data for the staff view. No real people.

export type Status = 'New' | 'Contacted' | 'Referred' | 'Evaluation scheduled' | 'Closed'

export interface Family {
  id: string
  label: string
  language: 'English' | 'Spanish'
  where: number // index into the "Where are you now?" options
  barriers: string[]
  contact: 'Call' | 'Text' | 'Email'
  bestTime: string
  leaveMessage: boolean
  status: Status
  daysWaiting: number
  talkedAboutSurgery: 'Yes' | 'No' | 'Not sure'
  notes: string[]
}

export const statuses: Status[] = ['New', 'Contacted', 'Referred', 'Evaluation scheduled', 'Closed']

export const families: Family[] = [
  { id: 'a', label: 'Family A', language: 'Spanish', where: 0, barriers: ['Insurance', 'Getting to appointments'], contact: 'Text', bestTime: 'Evening', leaveMessage: true, status: 'New', daysWaiting: 3, talkedAboutSurgery: 'No', notes: [] },
  { id: 'b', label: 'Family B', language: 'English', where: 1, barriers: ['Time off work'], contact: 'Call', bestTime: 'Morning', leaveMessage: false, status: 'New', daysWaiting: 1, talkedAboutSurgery: 'Yes', notes: [] },
  { id: 'c', label: 'Family C', language: 'Spanish', where: 4, barriers: ['Language', 'Understanding medical information'], contact: 'Call', bestTime: 'Afternoon', leaveMessage: true, status: 'Contacted', daysWaiting: 6, talkedAboutSurgery: 'Not sure', notes: ['Left voicemail in Spanish (fake note).'] },
  { id: 'd', label: 'Family D', language: 'English', where: 2, barriers: ['Distance', 'Coordinating appointments'], contact: 'Email', bestTime: 'Evening', leaveMessage: true, status: 'Referred', daysWaiting: 12, talkedAboutSurgery: 'Yes', notes: ['Referral sent (fake note).'] },
  { id: 'e', label: 'Family E', language: 'Spanish', where: 1, barriers: ['Insurance'], contact: 'Text', bestTime: 'Morning', leaveMessage: true, status: 'Evaluation scheduled', daysWaiting: 20, talkedAboutSurgery: 'Yes', notes: ['First visit booked (fake note).'] },
  { id: 'f', label: 'Family F', language: 'English', where: 3, barriers: [], contact: 'Call', bestTime: 'Afternoon', leaveMessage: false, status: 'Contacted', daysWaiting: 4, talkedAboutSurgery: 'Yes', notes: [] },
  { id: 'g', label: 'Family G', language: 'Spanish', where: 0, barriers: ['Getting to appointments', 'Time off work', 'Distance'], contact: 'Text', bestTime: 'Evening', leaveMessage: true, status: 'New', daysWaiting: 2, talkedAboutSurgery: 'No', notes: [] },
  { id: 'h', label: 'Family H', language: 'English', where: 4, barriers: ['Understanding medical information'], contact: 'Email', bestTime: 'Morning', leaveMessage: true, status: 'Closed', daysWaiting: 30, talkedAboutSurgery: 'Not sure', notes: ['Family chose to wait (fake note).'] },
]

// Fake study numbers for the feasibility screen.
export const studyNumbers = {
  visits: 142,
  checkinsStarted: 61,
  checkinsFinished: 44,
  helpRequests: 23,
  linkedToEvaluation: 9,
}
