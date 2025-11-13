// ------- USER ENTITY DEFINITION -------
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', unique: true, length: 150 })
  email: string;

  @Column('text', { array: true, nullable: true })
  push_token: string[] | null;

  @Column({
    type: 'jsonb',
    default: () => '\'{"email": true, "push": false}\'',
  })
  preferences: { email: boolean; push: boolean };

  @Column({ type: 'varchar' })
  password?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
