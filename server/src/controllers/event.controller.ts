import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { EventModel } from '../models/Event';

export const getCampusEvents = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;
  const { type, status = 'upcoming' } = req.query;

  const query: any = { status };

  if (universityId) {
    query.universityId = universityId;
  }

  if (type) {
    query.type = type;
  }

  const events = await EventModel.find(query)
    .populate('organizerId', 'username avatarUrl level credibilityScore')
    .sort({ startDate: 1 })
    .limit(50);

  res.json({ success: true, data: events });
});

export const createEvent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;
  
  if (!universityId) {
    return res.status(400).json({ success: false, message: 'University context required' });
  }

  const { title, description, type, coverImage, startDate, endDate, location, locationName, isTicketed, ticketPrice, maxAttendees } = req.body;

  const event = await EventModel.create({
    organizerId: req.user?.id,
    universityId,
    title,
    description,
    type,
    coverImage,
    startDate,
    endDate,
    location,
    locationName,
    isTicketed,
    ticketPrice,
    maxAttendees,
  });

  res.status(201).json({ success: true, data: event });
});

export const rsvpEvent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const eventId = req.params.id;
  const userId = req.user?.id;

  const event = await EventModel.findById(eventId);
  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  if (event.maxAttendees && event.attendees.length >= event.maxAttendees && !event.attendees.includes(userId as any)) {
    return res.status(400).json({ success: false, message: 'Event is full' });
  }

  // Toggle RSVP
  const attendeeIndex = event.attendees.indexOf(userId as any);
  if (attendeeIndex > -1) {
    event.attendees.splice(attendeeIndex, 1);
  } else {
    event.attendees.push(userId as any);
  }

  await event.save();

  res.json({ success: true, data: event });
});

export const getEvent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const event = await EventModel.findById(req.params.id)
    .populate('organizerId', 'username avatarUrl level credibilityScore')
    .populate('attendees', 'username avatarUrl level');

  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  res.json({ success: true, data: event });
});
