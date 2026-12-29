export type ApplicationStatus = 'Pending' | 'Accepted' | 'Rejected';
export type ApplicationDecision = Exclude<ApplicationStatus, 'Pending'>;

// Shape returned by GET /applications for the employer.
export interface IPublicationApplication {
  id: number;
  publicationId: number;
  workerId: number;
  status: ApplicationStatus;
  createdAt: string;
  respondedAt: string | null;
  publication: { id: number; title: string; companyId: number };
  workerProfile: {
    id: number;
    user: { id: number; first_name: string; last_name: string };
  };
}
