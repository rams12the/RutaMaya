import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Equipaje } from "./Equipaje";

@Entity("historial_equipaje")
export class HistorialEquipaje {
    @PrimaryGeneratedColumn()
    id_historial_equipaje!: number;

    @Column({ type: "integer" })
    id_equipaje!: number;

    @Column({ type: "varchar", length: 30 })
    estado_anterior!: string;

    @Column({ type: "varchar", length: 30 })
    estado_nuevo!: string;

    @Column({ type: "timestamp" })
    fecha_cambio!: Date;

    @Column({ type: "varchar", length: 250, nullable: true })
    observacion!: string | null;

    @ManyToOne(() => Equipaje, (equipaje) => equipaje.historial)
    @JoinColumn({ name: "id_equipaje" })
    equipaje!: Equipaje;
}