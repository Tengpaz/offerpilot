import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import JobManage from '../../src/pages/recruiter/JobManage';
import { AuthProvider } from '../../src/contexts/AuthContext';
import * as api from '../../src/services/api';

jest.mock('../../src/services/api');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('JobManage Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockJobs = [
    { id: 1, title: 'Frontend Developer', company: 'Tech Corp', city: 'Beijing', is_active: true, created_at: '2023-10-01' },
    { id: 2, title: 'Backend Engineer', company: 'Data Inc', city: 'Shanghai', is_active: false, created_at: '2023-10-02' },
  ];

  const renderWithProviders = (component) => {
    return render(
      <MemoryRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </MemoryRouter>
    );
  };

  test('renders job management page with create button and job list', async () => {
    api.getRecruiterJobs.mockResolvedValue({ jobs: mockJobs, total: 2 });
    renderWithProviders(<JobManage />);
    await waitFor(() => {
      expect(screen.getByText(/manage jobs/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create new job/i })).toBeInTheDocument();
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
      expect(screen.getByText('Backend Engineer')).toBeInTheDocument();
    });
  });

  test('fetches recruiter jobs on mount', async () => {
    api.getRecruiterJobs.mockResolvedValue({ jobs: mockJobs, total: 2 });
    renderWithProviders(<JobManage />);
    await waitFor(() => {
      expect(api.getRecruiterJobs).toHaveBeenCalled();
      expect(screen.getByText('Tech Corp')).toBeInTheDocument();
    });
  });

  test('navigates to create job page', () => {
    api.getRecruiterJobs.mockResolvedValue({ jobs: [], total: 0 });
    renderWithProviders(<JobManage />);
    fireEvent.click(screen.getByRole('button', { name: /create new job/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/recruiter/jobs/create');
  });

  test('edits a job', async () => {
    api.getRecruiterJobs.mockResolvedValue({ jobs: mockJobs, total: 2 });
    renderWithProviders(<JobManage />);
    await waitFor(() => {
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    });
    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    fireEvent.click(editButtons[0]);
    expect(mockNavigate).toHaveBeenCalledWith('/recruiter/jobs/1/edit');
  });

  test('toggles job active status', async () => {
    api.getRecruiterJobs.mockResolvedValue({ jobs: mockJobs, total: 2 });
    api.updateJob.mockResolvedValue({ ...mockJobs[0], is_active: false });
    renderWithProviders(<JobManage />);
    await waitFor(() => {
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    });
    const toggleButtons = screen.getAllByRole('button', { name: /toggle active/i });
    fireEvent.click(toggleButtons[0]);
    await waitFor(() => {
      expect(api.updateJob).toHaveBeenCalledWith(1, { is_active: false });
      expect(screen.getByText(/job updated/i)).toBeInTheDocument();
    });
  });

  test('deletes a job with confirmation', async () => {
    api.getRecruiterJobs.mockResolvedValue({ jobs: mockJobs, total: 2 });
    api.deleteJob.mockResolvedValue({});
    window.confirm = jest.fn().mockReturnValue(true);
    renderWithProviders(<JobManage />);
    await waitFor(() => {
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    });
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    fireEvent.click(deleteButtons[0]);
    await waitFor(() => {
      expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to delete this job?');
      expect(api.deleteJob).toHaveBeenCalledWith(1);
      expect(screen.getByText(/job deleted/i)).toBeInTheDocument();
    });
  });

  test('shows error when job fetch fails', async () => {
    api.getRecruiterJobs.mockRejectedValue(new Error('Network error'));
    renderWithProviders(<JobManage />);
    await waitFor(() => {
      expect(screen.getByText(/failed to load jobs/i)).toBeInTheDocument();
    });
  });
});
