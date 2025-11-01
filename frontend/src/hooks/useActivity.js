import { useState } from 'react';
import { activityAPI } from '../services/api';

export const useActivity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      console.log('Fetching activities...');
      const response = await activityAPI.getActivities();
      console.log('Activities response:', response);
      console.log('Activities data:', response.data);
      // The API returns the activities array directly, not wrapped in pagination
      setActivities(response.data || []);
      console.log('Activities set:', response.data?.length || 0, 'items');
    } catch (error) {
      console.error('Failed to fetch activities:', error);
      console.error('Error details:', error.response?.data);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFileActivities = async (fileId) => {
    setLoading(true);
    try {
      const response = await activityAPI.getFileActivities(fileId);
      setActivities(response.data || []);
    } catch (error) {
      console.error('Failed to fetch file activities:', error);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    activities,
    loading,
    fetchActivities,
    fetchFileActivities,
  };
};
