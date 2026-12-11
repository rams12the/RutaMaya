import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Pago } from "./Pago";

@Entity("reembolso")
export class Reembolso {
    @PrimaryGeneratedColumn()
    id_reembolso!: number;

    @Column({ type: "integer" })
    id_pago!: number;

    @Column({ type: "numeric", precision: 10, scale: 2 })
    monto!: string;

    @Column({ type: "varchar", length: 250 })
    motivo!: string;

    @Column({ type: "timestamp" })
    fecha_solicitud!: Date;

    @Column({ type: "timestamp", nullable: true })
    fecha_reembolso!: Date | null;

    @Column({ type: "varchar", length: 20 })
    estado!: string;

    @ManyToOne(() => Pago)
    @JoinColumn({ name: "id_pago" })
    pago!: Pago;
}