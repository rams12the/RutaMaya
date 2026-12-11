import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("pasajero")
export class Pasajero {
    @PrimaryGeneratedColumn()
    id_pasajero!: number;

    @Column({ type: "varchar", length: 100 })
    nombre!: string;

    @Column({ type: "varchar", length: 100 })
    apellidos!: string;

    @Column({ type: "date" })
    fecha_nacimiento!: string;

    @Column({ type: "varchar", length: 20, nullable: true })
    telefono!: string | null;

    @Column({ type: "varchar", length: 150, nullable: true })
    correo!: string | null;
}