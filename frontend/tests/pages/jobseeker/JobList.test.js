import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import JobList from '../../src/pages/jobseeker/JobList';
import { AuthProvider } from '../../src/contexts/AuthContext';
import * as api from '../../src/services/api';

jest.mock('../../src/services/api');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('JobList Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockJobs = [
    { id: 1, title: 'Frontend Developer', company: 'Tech Corp', city: 'Beijing', salary_min: 20000, salary_max: 30000, experience_required: '1-3 years', education_required: 'Bachelor' },
    { id: 2, title: 'Backend Engineer', company: 'Data Inc', city: 'Shanghai', salary_min: 25000, salary_max: 40000, experience_required: '3-5 years', education_required: 'Master' },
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

  test('renders job list with search and filter controls', async () => {
    api.getJobs.mockResolvedValue({ jobs: mockJobs, total: 2 });
    renderWithProviders(<JobList />);
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search jobs/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/city/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/salary range/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /apply filters/i })).toBeInTheDocument();
    });
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    expect(screen.getByText('Backend Engineer')).toBeInTheDocument();
  });

  test('fetches and displays jobs on mount', async () => {
    api.getJobs.mockResolvedValue({ jobs: mockJobs, total: 2 });
    renderWithProviders(<JobList />);
    await waitFor(() => {
      expect(api.getJobs).toHaveBeenCalledWith({ page: 1, limit: 10 });
    });
    expect(screen.getByText('Tech Corp')).toBeInTheDocument();
    expect(screen.getByText('Data Inc')).toBeInTheDocument();
  });

  test('searches jobs when search input changes', async () => {
    api.getJobs.mockResolvedValue({ jobs: [mockJobs[0]], total: 1 });
    renderWithProviders(<JobList />);
    const searchInput = screen.getByPlaceholderText(/search jobs/i);
    fireEvent.change(searchInput, { target: { value: 'Frontend' } });
    fireEvent.click(screen.getByRole('button', { name: /search/i }));
    await waitFor(() => {
      expect(api.getJobs).toHaveBeenCalledWith({ page: 1, limit: 10, keyword: 'Frontend' });
    });
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    expect(screen.queryByText('Backend Engineer')).not.toBeInTheDocument();
  });

  test('applies filters and updates job list', async () => {
    api.getJobs.mockResolvedValue({ jobs: [mockJobs[1]], total: 1 });
    renderWithProviders(<JobList />);
    const citySelect = screen.getByLabelText(/city/i);
    fireEvent.change(citySelect, { target: { value: 'Shanghai' } });
    fireEvent.click(screen.getByRole('button', { name: /apply filters/i }));
    await waitFor(() => {
      expect(api.getJobs).toHaveBeenCalledWith({ page: 1, limit: 10, city: 'Shanghai' });
    });
    expect(screen.getByText('Backend Engineer')).toBeInTheDocument();
    expect(screen.queryByText('Frontend Developer')).not.toBeInTheDocument();
  });

  test('navigates to job details when a job card is clicked', async () => {
    api.getJobs.mockResolvedValue({ jobs: mockJobs, total: 2 });
    renderWithProviders(<JobList />);
    await waitFor(() => {
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Frontend Developer'));
    expect(mockNavigate).toHaveBeenCalledWith('/jobseeker/jobs/1');
  });

  test('shows error message when job fetch fails', async () => {
    api.getJobs.mockRejectedValue(new Error('Network error'));
    renderWithProviders(<JobList />);
    await waitFor(() => {
      expect(screen.getByText(/failed to load jobs/i)).toBeInTheDocument();
    });
  });
});
