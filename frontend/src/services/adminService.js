import { admin } from './api';

export const getUsers = async () => {
  try {
    return await admin.getUsers();
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

export const getJobs = async () => {
  try {
    return await admin.getJobs();
  } catch (error) {
    console.error('Error fetching jobs:', error);
    throw error;
  }
};

export const getTaskLogs = async () => {
  try {
    return await admin.getTaskLogs();
  } catch (error) {
    console.error('Error fetching task logs:', error);
    throw error;
  }
};
