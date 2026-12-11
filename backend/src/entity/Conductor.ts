import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("conductor")
export class Conductor {
    @PrimaryGeneratedColumn()
    id_conductor!: number;

    @Column({ type: "varchar", length: 100 })
    nombre!: string;

    @Column({ type: "varchar", length: 100 })
    apellidos!: string;

    @Column({ type: "varchar", length: 50, unique: true })
    numero_licencia!: string;

    @Column({ type: "varchar", length: 20 })
    tipo_licencia!: string;

    @Column({ type: "date" })
    fecha_vencimiento_licencia!: string;

    @Column({ type: "boolean" })
    activo!: boolean;
}