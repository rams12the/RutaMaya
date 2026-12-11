import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { Boleto } from "./Boleto";
import { Corrida } from "./Corrida";
import { HistorialEquipaje } from "./HistorialEquipaje";

@Entity("equipaje")
export class Equipaje {
    @PrimaryGeneratedColumn()
    id_equipaje!: number;

    @Column({ type: "integer" })
    id_boleto!: number;

    @Column({ type: "integer" })
    id_corrida!: number;

    @Column({ type: "varchar", length: 50, unique: true })
    codigo_talon!: string;

    @Column({ type: "varchar", length: 250 })
    descripcion!: string;

    @Column({ type: "numeric", precision: 6, scale: 2 })
    peso!: string;

    @Column({ type: "timestamp" })
    fecha_documentacion!: Date;

    @Column({ type: "timestamp", nullable: true })
    fecha_entrega!: Date | null;

    @Column({ type: "boolean" })
    validado_por_talon!: boolean;

    @Column({ type: "varchar", length: 250, nullable: true })
    observacion_estado!: string | null;

    @Column({ type: "varchar", length: 30 })
    estado!: string;

    @ManyToOne(() => Boleto)
    @JoinColumn({ name: "id_boleto" })
    boleto!: Boleto;

    @ManyToOne(() => Corrida)
    @JoinColumn({ name: "id_corrida" })
    corrida!: Corrida;

    @OneToMany(() => HistorialEquipaje, (historial) => historial.equipaje)
    historial!: HistorialEquipaje[];
}