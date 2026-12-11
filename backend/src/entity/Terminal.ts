import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("terminal")
export class Terminal {
    @PrimaryGeneratedColumn()
    id_terminal!: number;

    @Column({ type: "varchar", length: 100 })
    nombre!: string;

    @Column({ type: "varchar", length: 100 })
    ciudad!: string;

    @Column({ type: "varchar", length: 100 })
    estado!: string;
}