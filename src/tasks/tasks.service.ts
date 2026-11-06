import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class TasksService {
  private readonly filePath = path.resolve(process.cwd(), 'tasks.json');

  constructor() {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([]));
    }
  }

  private readData(): any[] {
    return JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
  }

  private writeData(data: any[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  findAll() { return this.readData(); }
  
  findOne(id: string) {
    const task = this.readData().find(t => t.id === id);
    if (!task) throw new NotFoundException('Não encontrado');
    return task;
  }

  create(data: any) {
    const tasks = this.readData();
    const newTask = { id: Date.now().toString(), ...data };
    tasks.push(newTask);
    this.writeData(tasks);
    return newTask;
  }

  update(id: string, data: any) {
    let tasks = this.readData();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) throw new NotFoundException('Não encontrado');
    tasks[index] = { id, ...data };
    this.writeData(tasks);
    return tasks[index];
  }

  patch(id: string, data: any) {
    let tasks = this.readData();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) throw new NotFoundException('Não encontrado');
    tasks[index] = { ...tasks[index], ...data };
    this.writeData(tasks);
    return tasks[index];
  }

  remove(id: string) {
    let tasks = this.readData();
    const filtered = tasks.filter(t => t.id !== id);
    this.writeData(filtered);
    return { deleted: true };
  }
}