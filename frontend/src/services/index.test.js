import api, { auth, jobs, resumes, applications, user, admin, qa } from './index';

// Mock the api module
jest.mock('./api', () => ({
  auth: { register: jest.fn() },
  jobs: { getJobs: jest.fn() },
  resumes: { uploadResume: jest.fn() },
  applications: { createApplication: jest.fn() },
  user: { getPreferences: jest.fn() },
  admin: { getUsers: jest.fn() },
  qa: { ask: jest.fn() },
  default: {
    auth: { register: jest.fn() },
    jobs: { getJobs: jest.fn() },
    resumes: { uploadResume: jest.fn() },
    applications: { createApplication: jest.fn() },
    user: { getPreferences: jest.fn() },
    admin: { getUsers: jest.fn() },
    qa: { ask: jest.fn() },
  },
}));

describe('services/index', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should re-export auth from api', () => {
    expect(auth).toBeDefined();
    expect(auth.register).toBeDefined();
  });

  it('should re-export jobs from api', () => {
    expect(jobs).toBeDefined();
    expect(jobs.getJobs).toBeDefined();
  });

  it('should re-export resumes from api', () => {
    expect(resumes).toBeDefined();
    expect(resumes.uploadResume).toBeDefined();
  });

  it('should re-export applications from api', () => {
    expect(applications).toBeDefined();
    expect(applications.createApplication).toBeDefined();
  });

  it('should re-export user from api', () => {
    expect(user).toBeDefined();
    expect(user.getPreferences).toBeDefined();
  });

  it('should re-export admin from api', () => {
    expect(admin).toBeDefined();
    expect(admin.getUsers).toBeDefined();
  });

  it('should re-export qa from api', () => {
    expect(qa).toBeDefined();
    expect(qa.ask).toBeDefined();
  });

  it('should default export the same api object', () => {
    expect(api).toBeDefined();
    expect(api.auth).toBe(auth);
    expect(api.jobs).toBe(jobs);
    expect(api.resumes).toBe(resumes);
    expect(api.applications).toBe(applications);
    expect(api.user).toBe(user);
    expect(api.admin).toBe(admin);
    expect(api.qa).toBe(qa);
  });
});
