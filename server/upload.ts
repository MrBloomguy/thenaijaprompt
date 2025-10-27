
import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  // Accept images only
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

export async function processImage(filePath: string, options: {
  width?: number;
  height?: number;
  quality?: number;
} = {}): Promise<string> {
  const { width = 400, height = 400, quality = 80 } = options;
  
  const ext = path.extname(filePath);
  const processedPath = filePath.replace(ext, `-processed${ext}`);
  
  await sharp(filePath)
    .resize(width, height, { fit: 'cover' })
    .jpeg({ quality })
    .toFile(processedPath);
  
  // Remove original file
  fs.unlinkSync(filePath);
  
  return processedPath;
}

export function getFileUrl(filename: string): string {
  return `/uploads/${filename}`;
}
