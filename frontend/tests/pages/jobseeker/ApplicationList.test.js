import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ApplicationList from '../../src/pages/jobseeker/ApplicationList';
import { AuthProvider } from '../../src/contexts/AuthContext';
import * as api from '../../src/services/api';

jest.mock('../../src/services/api');

describe('ApplicationList Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockApplications = [
    { id: 1, job_title: 'Frontend Developer', company: 'Tech Corp', status: 'applied', applied_at: '2023-10-01' },
    { id: 2, job_title: 'Backend Engineer', company: 'Data Inc', status: 'interview', applied_at: '2023-10-02' },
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

  test('renders application list with status filter', async () => {
    api.getApplications.mockResolvedValue({ applications: mockApplications, total: 2 });
    renderWithProviders(<ApplicationList />);
    await waitFor(() => {
      expect(screen.getByText(/my applications/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/filter by status/i)).toBeInTheDocument();
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
      expect(screen.getByText('Backend Engineer')).toBeInTheDocument();
    });
  });

  test('fetches applications on mount', async () => {
    api.getApplications.mockResolvedValue({ applications: mockApplications, total: 2 });
    renderWithProviders(<ApplicationList />);
    await waitFor(() => {
      expect(api.getApplications).toHaveBeenCalled();
      expect(screen.getByText('Tech Corp')).toBeInTheDocument();
    });
  });

  test('filters applications by status', async () => {
    api.getApplications.mockResolvedValue({ applications: [mockApplications[0]], total: 1 });
    renderWithProviders(<ApplicationList />);
    const statusFilter = screen.getByLabelText(/filter by status/i);
    fireEvent.change(statusFilter, { target: { value: 'applied' } });
    fireEvent.click(screen.getByRole('button', { name: /apply filter/i }));
    await waitFor(() => {
      expect(api.getApplications).toHaveBeenCalledWith({ status: 'applied' });
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
      expect(screen.queryByText('Backend Engineer')).not.toBeInTheDocument();
    });
  });

  test('updates application status', async () => {
    api.getApplications.mockResolvedValue({ applications: mockApplications, total: 2 });
    api.updateApplicationStatus.mockResolvedValue({ ...mockApplications[0], status: 'interview' });
    renderWithProviders(<ApplicationList />);
    await waitFor(() => {
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    });
    const statusSelect = screen.getAllByLabelText(/status/i)[0];
    fireEvent.change(statusSelect, { target: { value: 'interview' } });
    await waitFor(() => {
      expect(api.updateApplicationStatus).toHaveBeenCalledWith(1, { status: 'interview' });
      expect(screen.getByText(/status updated/i)).toBeInTheDocument();
    });
  });

  test('shows error when fetching applications fails', async () => {
    api.getApplications.mockRejectedValue(new Error('Network error'));
    renderWithProviders(<ApplicationList />);
    await waitFor(() => {
      expect(screen.getByText(/failed to load applications/i)).toBeInTheDocument();
    });
  });

  test('navigates to job details when application is clicked', async () => {
    api.getApplications.mockResolvedValue({ applications: mockApplications, total: 2 });
    renderWithProviders(<ApplicationList />);
    await waitFor(() => {
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Frontend Developer'));
    expect(screen.getByText(/job details/i)).toBeInTheDocument(); // Assuming a modal or new view
  });
});
