import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Boleto } from "./Boleto";

@Entity("historial_boleto")
export class HistorialBoleto {
    @PrimaryGeneratedColumn()
    id_historial_boleto!: number;

    @Column({ type: "integer" })
    id_boleto!: number;

    @Column({ type: "varchar", length: 30 })
    tipo_cambio!: string;

    @Column({ type: "jsonb" })
    datos_anteriores!: Record<string, unknown>;

    @Column({ type: "jsonb" })
    datos_nuevos!: Record<string, unknown>;

    @Column({ type: "varchar", length: 250, nullable: true })
    motivo!: string | null;

    @Column({ type: "timestamp" })
    fecha_cambio!: Date;

    @ManyToOne(() => Boleto)
    @JoinColumn({ name: "id_boleto" })
    boleto!: Boleto;
}