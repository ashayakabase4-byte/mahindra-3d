import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
  id: string;
  email: string;
  name: string;
  carId: string;
  carName: string;
  variant: string;
  showroom: string;
  date: string;
  timeSlot: string;
  qrcode: string;
  createdAt: Date;
}

const BookingSchema = new Schema<IBooking>({
  id: { type: String, required: true, unique: true },
  email: { type: String, required: true, index: true },
  name: String,
  carId: { type: String, required: true },
  carName: String,
  variant: String,
  showroom: String,
  date: String,
  timeSlot: String,
  qrcode: String,
  createdAt: { type: Date, default: Date.now }
});

export const BookingModel = mongoose.models['Booking'] ?? mongoose.model<IBooking>('Booking', BookingSchema);

export interface IOtp extends Document {
  email: string;
  code: string;
  expires: Date;
}

const OtpSchema = new Schema<IOtp>({
  email: { type: String, required: true, unique: true },
  code: String,
  expires: Date
});

export const OtpModel = mongoose.models['Otp'] ?? mongoose.model<IOtp>('Otp', OtpSchema);

export interface ISavedConfig extends Document {
  email: string;
  carId: string;
  carName: string;
  color: string;
  wheels: string;
  interior: string;
  accessoriesCount: number;
  totalPrice: number;
  createdAt: Date;
}

const SavedConfigSchema = new Schema<ISavedConfig>({
  email: { type: String, required: true, index: true },
  carId: String,
  carName: String,
  color: String,
  wheels: String,
  interior: String,
  accessoriesCount: Number,
  totalPrice: Number,
  createdAt: { type: Date, default: Date.now }
});

export const SavedConfigModel =
  mongoose.models['SavedConfig'] ?? mongoose.model<ISavedConfig>('SavedConfig', SavedConfigSchema);
