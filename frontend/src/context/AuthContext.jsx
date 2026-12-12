import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const DEMO_ADMIN = {
  id: 'ADM-01',
  name: 'د. مصطفى محمود',
  email: 'admin@clinicflow.com',
  role: 'مدير النظام',
  avatar: 'MM',
};

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('clinicflow_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [currentDoctor, setCurrentDoctor] = useState(() => {
    try {
      const saved = localStorage.getItem('clinicflow_current_doctor');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const loginAdmin = async ({ email, password }) => {
    try {
      const res = await api.post('/auth/admin/login', { email, password });
      localStorage.setItem('clinicflow_admin_token', res.data.token);
      localStorage.setItem('clinicflow_admin_user', JSON.stringify(res.data.user));
      setAdmin(res.data.user);
      return { success: true, user: res.data.user };
    } catch (err) {
      // Fallback if backend is offline
      if (!err.response && email.trim().toLowerCase() === 'admin@clinicflow.com' && password === 'Admin@123') {
        localStorage.setItem('clinicflow_admin_token', 'cf_local_token');
        localStorage.setItem('clinicflow_admin_user', JSON.stringify(DEMO_ADMIN));
        setAdmin(DEMO_ADMIN);
        return { success: true, user: DEMO_ADMIN };
      }
      throw new Error(err.response?.data?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
    }
  };

  const logoutAdmin = () => {
    localStorage.removeItem('clinicflow_admin_token');
    localStorage.removeItem('clinicflow_admin_user');
    setAdmin(null);
  };

  const updateDoctorProfile = async (updates) => {
    if (!currentDoctor) throw new Error('سجّل الدخول إلى بوابة الطبيب أولاً.');
    const doctorId = currentDoctor._id || currentDoctor.id;
    const res = await api.patch('/doctor/profile', updates);
    const doctor = {
      ...currentDoctor,
      ...res.data,
      id: res.data._id || doctorId,
      specialty: res.data.specialty?.name || currentDoctor.specialty,
      specialtyId: res.data.specialty?._id || currentDoctor.specialtyId,
      experience: res.data.yearsOfExperience ?? currentDoctor.experience,
      fee: res.data.fee ?? currentDoctor.fee,
      room: res.data.location ?? currentDoctor.room,
      avatar: res.data.imageUrl ?? currentDoctor.avatar,
    };
    localStorage.setItem('clinicflow_current_doctor', JSON.stringify(doctor));
    setCurrentDoctor(doctor);
    return doctor;
  };

  const loginDoctor = async (email, password, doctorsList) => {
    try {
      const res = await api.post('/auth/doctor/login', { email, password });
      const doc = {
        ...res.data.doctor,
        id: res.data.doctor._id || res.data.doctor.id,
        specialty: res.data.doctor.specialty?.name || res.data.doctor.specialty,
        specialtyId: res.data.doctor.specialty?._id || res.data.doctor.specialty,
        experience: res.data.doctor.yearsOfExperience ?? 0,
        room: res.data.doctor.location || '',
        avatar: res.data.doctor.imageUrl || '',
      };
      if (res.data.token) localStorage.setItem('clinicflow_doctor_token', res.data.token);
      localStorage.setItem('clinicflow_current_doctor', JSON.stringify(doc));
      setCurrentDoctor(doc);
      return doc;
    } catch (err) {
      if (!err.response && doctorsList) {
        const found = doctorsList.find(
          (d) => d.email?.toLowerCase() === email.trim().toLowerCase() && (d.password || '123') === password
        );
        if (found) {
          localStorage.removeItem('clinicflow_doctor_token');
          localStorage.setItem('clinicflow_current_doctor', JSON.stringify(found));
          setCurrentDoctor(found);
          return found;
        }
      }
      throw new Error(err.response?.data?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
    }
  };

  const logoutDoctor = () => {
    localStorage.removeItem('clinicflow_doctor_token');
    localStorage.removeItem('clinicflow_current_doctor');
    setCurrentDoctor(null);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAdminAuthenticated: !!admin,
        loginAdmin,
        logoutAdmin,
        currentDoctor,
        loginDoctor,
        logoutDoctor,
        updateDoctorProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
