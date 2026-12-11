import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Corrida } from "./Corrida";

@Entity("asignacion_unidad")
export class AsignacionUnidad {
    @PrimaryGeneratedColumn()
    id_asignacion_unidad!: number;

    @Column({ type: "integer" })
    id_corrida!: number;

    @Column({ type: "integer" })
    id_autobus!: number;

    @Column({ type: "timestamp" })
    fecha_asignacion!: Date;

    @Column({ type: "timestamp", nullable: true })
    fecha_liberacion!: Date | null;

    @Column({ type: "varchar", length: 20 })
    estado_asignacion!: string;

    @ManyToOne(() => Corrida)
    @JoinColumn({ name: "id_corrida" })
    corrida!: Corrida;
}