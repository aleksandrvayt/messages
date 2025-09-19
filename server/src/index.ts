import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import prisma from './prisma';

const app = express();

// Разрешаем запросы с клиентского dev-сервера Vite
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Схема валидации (zod)
const messageSchema = z.object({
  name: z.string().min(2, { message: 'Имя должно содержать минимум 2 символа' }),
  phone: z
    .string()
    .min(3, { message: 'Телефон обязателен' })
    .refine((val) => {
      const normalized = val.replace(/[\s()-]/g, '');
      return /^(\+375|80)\d{9}$/.test(normalized);
    }, { message: 'Телефон должен быть в формате +375XXXXXXXXX или 80XXXXXXXXX' }),
  message: z.string().min(2, { message: 'Сообщение должно содержать минимум 2 символа' }),
});

app.post('/api/messages', async (req, res) => {
  try {
    const parsed = messageSchema.parse(req.body);
    const phone = parsed.phone.replace(/[\s()-]/g, '');
    const created = await prisma.message.create({
      data: {
        name: parsed.name.trim(),
        phone,
        message: parsed.message.trim(),
      },
    });
    return res.status(201).json({ id: created.id });
  } catch (err: any) {
    // Если ошибка валидации zod
    if (err?.issues) {
      const errors = err.issues.map((i: any) => ({
        path: i.path.join('.'),
        message: i.message,
      }));
      return res.status(400).json({ errors });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
