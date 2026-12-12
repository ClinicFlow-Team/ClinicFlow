const express = require('express');
const publicController = require('../controllers/publicController');
const portalController = require('../controllers/portalController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Public Patient Endpoints (Andrew)
router.get('/specialties', publicController.getSpecialties);
router.get('/settings', publicController.getSiteSettings);
router.post('/contact', publicController.createContactMessage);
router.get('/doctors', publicController.getDoctors);
router.get('/doctors/:id', publicController.getDoctorById);
router.get('/doctors/:id/slots', publicController.getDoctorSlots);
router.post('/bookings', publicController.createBooking);

// Doctor & Admin Portal Endpoints (Mostafa & Roqia)
router.post('/auth/admin/login', portalController.adminLogin);
router.post('/auth/doctor/login', portalController.doctorLogin);
router.get('/bookings', authenticate, portalController.getBookings);
router.patch('/bookings/:id/hide', authenticate, portalController.hideBookingFromDashboard);
router.get('/contact/messages', requireAdmin, publicController.getContactMessages);
router.patch('/bookings/:id', authenticate, portalController.updateBooking);
router.patch('/doctor/profile', authenticate, portalController.updateOwnDoctorProfile);
router.post('/doctors', requireAdmin, portalController.createDoctor);
router.put('/doctors/:id', requireAdmin, portalController.updateDoctor);
router.delete('/doctors/:id', requireAdmin, portalController.deleteDoctor);
router.put('/doctors/:id/schedules', authenticate, portalController.updateDoctorSchedules);
router.post('/specialties', requireAdmin, portalController.createSpecialty);
router.put('/specialties/:id', requireAdmin, portalController.updateSpecialty);
router.delete('/specialties/:id', requireAdmin, portalController.deleteSpecialty);
router.put('/settings', requireAdmin, portalController.updateSiteSettings);

module.exports = router;
