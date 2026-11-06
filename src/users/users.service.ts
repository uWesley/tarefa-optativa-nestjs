import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UsersService {
  private readonly filePath = path.resolve(process.cwd(), 'users.json');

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
    const user = this.readData().find(u => u.id === id);
    if (!user) throw new NotFoundException('Não encontrado');
    return user;
  }

  create(data: any) {
    const users = this.readData();
    const newUser = { id: Date.now().toString(), ...data };
    users.push(newUser);
    this.writeData(users);
    return newUser;
  }

  update(id: string, data: any) {
    let users = this.readData();
    const index = users.findIndex(u => u.id === id);
    if (index === -1) throw new NotFoundException('Não encontrado');
    users[index] = { id, ...data };
    this.writeData(users);
    return users[index];
  }

  patch(id: string, data: any) {
    let users = this.readData();
    const index = users.findIndex(u => u.id === id);
    if (index === -1) throw new NotFoundException('Não encontrado');
    users[index] = { ...users[index], ...data };
    this.writeData(users);
    return users[index];
  }

  remove(id: string) {
    let users = this.readData();
    const filtered = users.filter(u => u.id !== id);
    this.writeData(filtered);
    return { deleted: true };
  }
}