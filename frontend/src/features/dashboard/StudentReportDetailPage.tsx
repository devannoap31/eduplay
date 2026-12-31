import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import {
  getWibTodayKey,
  shiftDateKey,
  StudentReportData,
} from '../reports/report-helpers';
import { StudentCalendarMode, StudentReportView } from '../reports/StudentReportView';

export const StudentReportDetailPage: React.FC = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();

  const [calendarMode, setCalendarMode] = useState<StudentCalendarMode>('7d');
  const [singleDate, setSingleDate] = useState<string>(() => getWibTodayKey());
  const [startDate, setStartDate] = useState<string>(() => shiftDateKey(getWibTodayKey(), -6));
  const [endDate, setEndDate] = useState<string>(() => getWibTodayKey());

  const [report, setReport] = useState<StudentReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStudentReport = useCallback(async () => {
    if (!studentId) return;
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {};
      if (calendarMode === 'single' && singleDate) {
        params.date = singleDate;
      } else if ((calendarMode === 'range' || calendarMode === '7d') && (startDate || endDate)) {
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
      } else {
        params.period = 'all';
      }

      const data = (await apiClient.get(`/reports/students/${studentId}`, {
        params,
      })) as StudentReportData;
      setReport(data);
    } catch (err) {
      setReport(null);
      setError(getApiErrorMessage(err, 'Gagal memuat laporan siswa'));
    } finally {
      setLoading(false);
    }
  }, [calendarMode, endDate, singleDate, startDate, studentId]);

  useEffect(() => {
    void loadStudentReport();
  }, [loadStudentReport]);

  const handleSelectPreset = (mode: 'all' | '7d') => {
    if (mode === '7d') {
      const today = getWibTodayKey();
      setStartDate(shiftDateKey(today, -6));
      setEndDate(today);
      setCalendarMode('7d');
    } else {
      setCalendarMode('all');
    }
  };

  const handleChangeSingleDate = (date: string) => {
    setSingleDate(date);
    setCalendarMode(date ? 'single' : 'all');
  };

  const handleChangeRange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
    setCalendarMode(start || end ? 'range' : 'all');
  };

  const handleCreateObservation = async (payload: { category: string; note: string }) => {
    if (!studentId) return;
    await apiClient.post(`/tk/students/${studentId}/observations`, {
      category: payload.category,
      note: payload.note,
      isShared: true,
    });
    await loadStudentReport();
  };

  return (
    <StudentReportView
      viewerRole="teacher"
      report={report}
      loading={loading}
      error={error}
      calendarMode={calendarMode}
      singleDate={singleDate}
      startDate={startDate}
      endDate={endDate}
      onSelectPreset={handleSelectPreset}
      onChangeSingleDate={handleChangeSingleDate}
      onChangeRange={handleChangeRange}
      onBack={() => navigate('/dashboard/reports/students')}
      backLabel="Daftar Tracking Siswa"
      onCreateObservation={handleCreateObservation}
    />
  );
};
