import { Router, json } from 'express';
import { connectDatabase, isDatabaseConnected } from './db.js';
import { BookingModel, OtpModel, SavedConfigModel } from './models.js';

const memoryOtp = new Map<string, { code: string; expires: number }>();
const memoryBookings: Array<Record<string, string>> = [];
const memoryConfigs: Array<Record<string, unknown>> = [];

function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function createApiRouter(): Router {
  const router = Router();
  router.use(json());

  connectDatabase().catch(() => {});

  router.get('/health', (_req, res) => {
    res.json({ ok: true, database: isDatabaseConnected() ? 'mongodb' : 'memory' });
  });

  router.post('/auth/send-otp', async (req, res) => {
    const email = String(req.body?.email || '').trim();
    if (!email.includes('@')) {
      res.status(400).json({ success: false, message: 'Valid email required' });
      return;
    }
    const code = generateOtp();
    const expires = new Date(Date.now() + 10 * 60 * 1000);

    if (isDatabaseConnected()) {
      await OtpModel.findOneAndUpdate(
        { email },
        { email, code, expires },
        { upsert: true }
      );
    } else {
      memoryOtp.set(email, { code, expires: expires.getTime() });
    }

    console.log(`[OTP] ${email} → ${code}`);
    res.json({ success: true, message: 'OTP sent successfully', demoOtp: code });
  });

  router.post('/auth/verify-otp', async (req, res) => {
    const email = String(req.body?.email || '').trim();
    const otp = String(req.body?.otp || '').trim();

    if (isDatabaseConnected()) {
      const record = await OtpModel.findOne({ email });
      if (!record || record.expires < new Date()) {
        res.status(400).json({ success: false, message: 'OTP expired or not found' });
        return;
      }
      if (record.code !== otp) {
        res.status(401).json({ success: false, message: 'Invalid OTP' });
        return;
      }
      await OtpModel.deleteOne({ email });
    } else {
      const record = memoryOtp.get(email);
      if (!record || record.expires < Date.now()) {
        res.status(400).json({ success: false, message: 'OTP expired or not found' });
        return;
      }
      if (record.code !== otp) {
        res.status(401).json({ success: false, message: 'Invalid OTP' });
        return;
      }
      memoryOtp.delete(email);
    }

    res.json({ success: true, message: 'OTP verified' });
  });

  router.post('/bookings', async (req, res) => {
    const { email, name, carId, carName, variant, showroom, date, timeSlot } = req.body || {};
    if (!email || !carId || !date || !timeSlot) {
      res.status(400).json({ success: false, message: 'Missing required fields' });
      return;
    }

    const id = 'BK_' + Math.floor(Math.random() * 900000 + 100000);
    const booking = {
      id,
      email,
      name: name || 'Guest',
      carId,
      carName: carName || carId,
      variant: variant || 'AX7 Luxury Pack',
      showroom: showroom || 'Mahindra Showroom',
      date,
      timeSlot,
      qrcode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${id}`,
      createdAt: new Date().toISOString()
    };

    if (isDatabaseConnected()) {
      await BookingModel.create({ ...booking, createdAt: new Date() });
    } else {
      memoryBookings.push(booking);
    }

    res.status(201).json({ success: true, booking });
  });

  router.get('/bookings/:email', async (req, res) => {
    const email = decodeURIComponent(req.params.email);

    if (isDatabaseConnected()) {
      const bookings = await BookingModel.find({ email }).sort({ createdAt: -1 }).lean();
      res.json({ bookings });
      return;
    }

    res.json({ bookings: memoryBookings.filter(b => b['email'] === email) });
  });

  router.post('/configurations', async (req, res) => {
    const { email, carId, carName, color, wheels, interior, accessoriesCount, totalPrice } = req.body || {};
    if (!email || !carId) {
      res.status(400).json({ success: false, message: 'Missing required fields' });
      return;
    }

    const config = {
      email,
      carId,
      carName,
      color,
      wheels,
      interior,
      accessoriesCount: accessoriesCount ?? 0,
      totalPrice: totalPrice ?? 0,
      createdAt: new Date().toISOString()
    };

    if (isDatabaseConnected()) {
      await SavedConfigModel.create({ ...config, createdAt: new Date() });
    } else {
      memoryConfigs.push(config);
    }

    res.status(201).json({ success: true, config });
  });

  router.get('/configurations/:email', async (req, res) => {
    const email = decodeURIComponent(req.params.email);

    if (isDatabaseConnected()) {
      const configs = await SavedConfigModel.find({ email }).sort({ createdAt: -1 }).lean();
      res.json({ configurations: configs });
      return;
    }

    res.json({ configurations: memoryConfigs.filter(c => c['email'] === email) });
  });

  return router;
}
