import { useCallback, useEffect, useState } from 'react';
import { cameraApi, normalizeCamera } from '@/services/cameras/cameraApi';

export function useCameras(filters = {}) {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCameras = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await cameraApi.list(filters);
      const list = Array.isArray(data?.cameras) ? data.cameras : Array.isArray(data) ? data : [];
      setCameras(list.map(normalizeCamera));
    } catch (err) {
      setError(err.message || 'Failed to load cameras');
      setCameras([]);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    fetchCameras();
  }, [fetchCameras]);

  return { cameras, loading, error, refetch: fetchCameras };
}

export function useCamera(cameraId) {
  const [camera, setCamera] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCamera = useCallback(async () => {
    if (!cameraId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await cameraApi.getById(cameraId);
      setCamera(normalizeCamera(data.camera));
    } catch (err) {
      setError(err.message || 'Failed to load camera');
      setCamera(null);
    } finally {
      setLoading(false);
    }
  }, [cameraId]);

  useEffect(() => {
    fetchCamera();
  }, [fetchCamera]);

  return { camera, loading, error, refetch: fetchCamera };
}

export function useCameraGroups() {
  return { groups: [], loading: false, error: null, refetch: () => {} };
}

export function useCameraMeta() {
  return {
    camera_types: ['rtsp', 'ip_camera', 'onvif', 'usb'],
    camera_statuses: ['online', 'offline', 'reconnecting', 'error', 'inactive'],
  };
}
