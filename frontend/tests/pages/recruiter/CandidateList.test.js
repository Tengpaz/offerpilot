import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CandidateList from '../CandidateList';
import api from '../../services/api';

jest.mock('../../services/api');

const mockCandidates = [
  {
    id: 101,
    user: {
      name: 'John Doe',
      email: 'john@example.com'
    },
    applied_at: '2023-10-01T12:00:00Z',
    status: 'applied'
  },
  {
    id: 102,
    user: {
      name: 'Jane Smith',
      email: 'jane@example.com'
    },
    applied_at: '2023-10-02T14:30:00Z',
    status: 'under_review'
  }
];

describe('CandidateList', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({ data: mockCandidates });
    api.put.mockResolvedValue({});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders candidate list', async () => {
    render(
      <BrowserRouter>
        <CandidateList />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });
  });

  test('shows status dropdown for each candidate', async () => {
    render(
      <BrowserRouter>
        <CandidateList />
      </BrowserRouter>
    );

    await waitFor(() => screen.getByText('John Doe'));
    expect(screen.getAllByLabelText('Update Status:')).toHaveLength(2);
  });
});