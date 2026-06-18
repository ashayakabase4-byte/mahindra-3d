import express from 'express';

const otpStore = new Map();
const bookingsStore = [];
const configsStore = [];

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const router = express.Router();
router.use(express.json());

router.get('/health', (_req, res) => {
  res.json({ ok: true, database: 'memory' });
});

router.post('/auth/send-otp', (req, res) => {
  const email = String(req.body?.email || '').trim();
  if (!email.includes('@')) {
    res.status(400).json({ success: false, message: 'Valid email required' });
    return;
  }
  const code = generateOtp();
  otpStore.set(email, { code, expires: Date.now() + 10 * 60 * 1000 });
  console.log(`[OTP] ${email} → ${code}`);
  res.json({ success: true, message: 'OTP sent successfully', demoOtp: code });
});

router.post('/auth/verify-otp', (req, res) => {
  const email = String(req.body?.email || '').trim();
  const otp = String(req.body?.otp || '').trim();
  const record = otpStore.get(email);
  if (!record || record.expires < Date.now()) {
    res.status(400).json({ success: false, message: 'OTP expired or not found' });
    return;
  }
  if (record.code !== otp) {
    res.status(401).json({ success: false, message: 'Invalid OTP' });
    return;
  }
  otpStore.delete(email);
  res.json({ success: true, message: 'OTP verified' });
});

router.post('/bookings', (req, res) => {
  const { email, name, carId, carName, variant, showroom, date, timeSlot } = req.body || {};
  if (!email || !carId || !date || !timeSlot) {
    res.status(400).json({ success: false, message: 'Missing required fields' });
    return;
  }
  const id = 'BK_' + Math.floor(Math.random() * 900000 + 100000);
  const booking = {
    id, email, name: name || 'Guest', carId,
    carName: carName || carId, variant: variant || 'AX7 Luxury Pack',
    showroom: showroom || 'Mahindra Showroom', date, timeSlot,
    qrcode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${id}`,
    createdAt: new Date().toISOString()
  };
  bookingsStore.push(booking);
  res.status(201).json({ success: true, booking });
});

router.get('/bookings/:email', (req, res) => {
  const email = decodeURIComponent(req.params.email);
  res.json({ bookings: bookingsStore.filter(b => b.email === email) });
});

router.post('/configurations', (req, res) => {
  const config = { ...req.body, createdAt: new Date().toISOString() };
  configsStore.push(config);
  res.status(201).json({ success: true, config });
});

router.get('/configurations/:email', (req, res) => {
  const email = decodeURIComponent(req.params.email);
  res.json({ configurations: configsStore.filter(c => c.email === email) });
});

const app = express();
const port = 4000;
app.use('/api', router);
app.listen(port, () => console.log(`Mahindra API → http://localhost:${port}/api`));
