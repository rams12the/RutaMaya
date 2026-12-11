import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Corrida } from "./Corrida";
import { Anden } from "./Anden";

@Entity("asignacion_anden")
export class AsignacionAnden {
    @PrimaryGeneratedColumn()
    id_asignacion_anden!: number;

    @Column({ type: "integer" })
    id_corrida!: number;

    @Column({ type: "integer" })
    id_anden!: number;

    @Column({ type: "timestamp" })
    hora_inicio_prog!: Date;

    @Column({ type: "timestamp" })
    hora_fin_prog!: Date;

    @Column({ type: "timestamp", nullable: true })
    hora_inicio_real!: Date | null;

    @Column({ type: "timestamp", nullable: true })
    hora_fin_real!: Date | null;

    @Column({ type: "varchar", length: 20 })
    estado_ocupacion!: string;

    @ManyToOne(() => Corrida)
    @JoinColumn({ name: "id_corrida" })
    corrida!: Corrida;

    @ManyToOne(() => Anden)
    @JoinColumn({ name: "id_anden" })
    anden!: Anden;
}