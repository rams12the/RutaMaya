import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Boleto } from "./Boleto";

@Entity("pago")
export class Pago {
    @PrimaryGeneratedColumn()
    id_pago!: number;

    @Column({ type: "integer" })
    id_boleto!: number;

    @Column({ type: "numeric", precision: 10, scale: 2 })
    monto!: string;

    @Column({ type: "varchar", length: 30 })
    metodo_pago!: string;

    @Column({ type: "varchar", length: 100, nullable: true })
    referencia!: string | null;

    @Column({ type: "timestamp" })
    fecha_pago!: Date;

    @Column({ type: "varchar", length: 20 })
    estado!: string;

    @ManyToOne(() => Boleto, (boleto) => boleto.pagos)
    @JoinColumn({ name: "id_boleto" })
    boleto!: Boleto;
}