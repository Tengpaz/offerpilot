import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider } from '../../contexts/AuthContext';
import Preferences from './Preferences';
import { getPreferences, updatePreferences } from '../../services/userService';

// Mock the services
jest.mock('../../services/userService', () => ({
  getPreferences: jest.fn(),
  updatePreferences: jest.fn(),
}));

// Mock the AuthContext
const mockUser = { id: 1, email: 'test@example.com', role: 'jobseeker' };
const MockAuthProvider = ({ children }) => (
  <AuthProvider value={{ user: mockUser }}>
    {children}
  </AuthProvider>
);

describe('Preferences Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders loading state initially', () => {
    getPreferences.mockImplementation(() => new Promise(() => {})); // never resolves
    render(
      <MockAuthProvider>
        <Preferences />
      </MockAuthProvider>
    );
    expect(screen.getByText(/loading preferences/i)).toBeInTheDocument();
  });

  test('renders form with fetched preferences', async () => {
    const mockPrefs = {
      targetJobTitle: 'Software Engineer',
      targetSkills: ['Python', 'JavaScript'],
    };
    getPreferences.mockResolvedValue(mockPrefs);

    render(
      <MockAuthProvider>
        <Preferences />
      </MockAuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/target job title/i)).toHaveValue('Software Engineer');
      expect(screen.getByLabelText(/target skills/i)).toHaveValue('Python, JavaScript');
    });
  });

  test('handles form submission successfully', async () => {
    getPreferences.mockResolvedValue({ targetJobTitle: '', targetSkills: [] });
    updatePreferences.mockResolvedValue({});

    render(
      <MockAuthProvider>
        <Preferences />
      </MockAuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/target job title/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/target job title/i), {
      target: { name: 'targetJobTitle', value: 'Data Scientist' },
    });
    fireEvent.change(screen.getByLabelText(/target skills/i), {
      target: { name: 'targetSkills', value: 'Python, SQL, ML' },
    });

    fireEvent.click(screen.getByRole('button', { name: /save preferences/i }));

    await waitFor(() => {
      expect(updatePreferences).toHaveBeenCalledWith({
        targetJobTitle: 'Data Scientist',
        targetSkills: ['Python', 'SQL', 'ML'],
      });
      expect(screen.getByText(/preferences updated successfully/i)).toBeInTheDocument();
    });
  });

  test('shows error on fetch failure', async () => {
    getPreferences.mockRejectedValue(new Error('Network error'));

    render(
      <MockAuthProvider>
        <Preferences />
      </MockAuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/failed to load preferences/i)).toBeInTheDocument();
    });
  });

  test('shows error on update failure', async () => {
    getPreferences.mockResolvedValue({ targetJobTitle: '', targetSkills: [] });
    updatePreferences.mockRejectedValue(new Error('Update failed'));

    render(
      <MockAuthProvider>
        <Preferences />
      </MockAuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/target job title/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/target job title/i), {
      target: { name: 'targetJobTitle', value: 'DevOps Engineer' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save preferences/i }));

    await waitFor(() => {
      expect(screen.getByText(/failed to update preferences/i)).toBeInTheDocument();
    });
  });
});