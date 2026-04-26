import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import UserList from '../../src/pages/admin/UserList';
import { AuthProvider } from '../../src/contexts/AuthContext';
import * as api from '../../src/services/api';

jest.mock('../../src/services/api');

describe('UserList Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockUsers = [
    { id: 1, email: 'user1@example.com', role: 'jobseeker', created_at: '2023-10-01' },
    { id: 2, email: 'user2@example.com', role: 'recruiter', created_at: '2023-10-02' },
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

  test('renders user list with role filter and search', async () => {
    api.getUsers.mockResolvedValue({ users: mockUsers, total: 2 });
    renderWithProviders(<UserList />);
    await waitFor(() => {
      expect(screen.getByText(/user management/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/search users/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/filter by role/i)).toBeInTheDocument();
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
      expect(screen.getByText('user2@example.com')).toBeInTheDocument();
    });
  });

  test('fetches users on mount', async () => {
    api.getUsers.mockResolvedValue({ users: mockUsers, total: 2 });
    renderWithProviders(<UserList />);
    await waitFor(() => {
      expect(api.getUsers).toHaveBeenCalledWith({ page: 1, limit: 10 });
      expect(screen.getByText('jobseeker')).toBeInTheDocument();
    });
  });

  test('searches users by email', async () => {
    api.getUsers.mockResolvedValue({ users: [mockUsers[0]], total: 1 });
    renderWithProviders(<UserList />);
    const searchInput = screen.getByPlaceholderText(/search users/i);
    fireEvent.change(searchInput, { target: { value: 'user1' } });
    fireEvent.click(screen.getByRole('button', { name: /search/i }));
    await waitFor(() => {
      expect(api.getUsers).toHaveBeenCalledWith({ page: 1, limit: 10, email: 'user1' });
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
      expect(screen.queryByText('user2@example.com')).not.toBeInTheDocument();
    });
  });

  test('filters users by role', async () => {
    api.getUsers.mockResolvedValue({ users: [mockUsers[1]], total: 1 });
    renderWithProviders(<UserList />);
    const roleFilter = screen.getByLabelText(/filter by role/i);
    fireEvent.change(roleFilter, { target: { value: 'recruiter' } });
    fireEvent.click(screen.getByRole('button', { name: /apply filter/i }));
    await waitFor(() => {
      expect(api.getUsers).toHaveBeenCalledWith({ page: 1, limit: 10, role: 'recruiter' });
      expect(screen.getByText('user2@example.com')).toBeInTheDocument();
      expect(screen.queryByText('user1@example.com')).not.toBeInTheDocument();
    });
  });

  test('shows user details modal when row is clicked', async () => {
    api.getUsers.mockResolvedValue({ users: mockUsers, total: 2 });
    renderWithProviders(<UserList />);
    await waitFor(() => {
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('user1@example.com'));
    expect(screen.getByText(/user details/i)).toBeInTheDocument();
    expect(screen.getByText(/email:/i)).toBeInTheDocument();
  });

  test('shows error when user fetch fails', async () => {
    api.getUsers.mockRejectedValue(new Error('Network error'));
    renderWithProviders(<UserList />);
    await waitFor(() => {
      expect(screen.getByText(/failed to load users/i)).toBeInTheDocument();
    });
  });

  test('paginates through user list', async () => {
    api.getUsers.mockResolvedValue({ users: mockUsers, total: 25 });
    renderWithProviders(<UserList />);
    await waitFor(() => {
      expect(screen.getByText(/page 1 of 3/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    await waitFor(() => {
      expect(api.getUsers).toHaveBeenCalledWith({ page: 2, limit: 10 });
    });
  });
});
