const express = require('express');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const router = express.Router();

// GET /api/messages/conversations - list all conversation partners
router.get('/conversations', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate('sender', 'name avatar role')
      .populate('receiver', 'name avatar role')
      .populate('property', 'name')
      .sort('-createdAt');

    // Build unique conversations
    const convMap = new Map();
    for (const msg of messages) {
      const other = msg.sender._id.toString() === userId.toString() ? msg.receiver : msg.sender;
      const key = other._id.toString();
      if (!convMap.has(key)) {
        convMap.set(key, { user: other, lastMessage: msg, unread: 0 });
      }
      if (!msg.isRead && msg.receiver._id.toString() === userId.toString()) {
        convMap.get(key).unread++;
      }
    }
    res.json(Array.from(convMap.values()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/messages/:userId - get conversation with specific user
router.get('/:userId', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const otherId = req.params.userId;
    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherId },
        { sender: otherId, receiver: userId },
      ],
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort('createdAt');

    // Mark as read
    await Message.updateMany(
      { sender: otherId, receiver: userId, isRead: false },
      { isRead: true }
    );
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/messages - send message
router.post('/', protect, async (req, res) => {
  try {
    const { receiver, content, property } = req.body;
    if (!receiver || !content) return res.status(400).json({ message: 'Receiver and content required' });
    const message = await Message.create({
      sender: req.user._id,
      receiver,
      content,
      property: property || undefined,
    });
    await message.populate('sender', 'name avatar');
    await message.populate('receiver', 'name avatar');
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
