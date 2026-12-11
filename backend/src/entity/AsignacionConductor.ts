import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Corrida } from "./Corrida";
import { Conductor } from "./Conductor";

@Entity("asignacion_conductor")
export class AsignacionConductor {
    @PrimaryGeneratedColumn()
    id_asignacion_conductor!: number;

    @Column({ type: "integer" })
    id_corrida!: number;

    @Column({ type: "integer" })
    id_conductor!: number;

    @Column({ type: "varchar", length: 20 })
    rol!: string;

    @Column({ type: "timestamp" })
    fecha_asignacion!: Date;

    @Column({ type: "timestamp", nullable: true })
    fecha_liberacion!: Date | null;

    @Column({ type: "varchar", length: 20 })
    estado_asignacion!: string;

    @ManyToOne(() => Corrida)
    @JoinColumn({ name: "id_corrida" })
    corrida!: Corrida;

    @ManyToOne(() => Conductor)
    @JoinColumn({ name: "id_conductor" })
    conductor!: Conductor;
}