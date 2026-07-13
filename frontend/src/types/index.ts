export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  priority: Priority;
  due_date: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface ImageItem {
  id: number;
  file_url: string;
  uploaded_at: string;
}

export interface Point {
  x: number;
  y: number;
}

export interface Polygon {
  id: string;
  points: Point[];
  color: string;
}

export interface AnnotationData {
  id: number;
  polygons: Polygon[];
  updated_at: string;
}
