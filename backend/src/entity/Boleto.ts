import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { Pasajero } from "./Pasajero";
import { Corrida } from "./Corrida";
import { Asiento } from "./Asiento";
import { Tarifa } from "./Tarifa";
import { Descuento } from "./Descuento";
import { Pago } from "./Pago";

@Entity("boleto")
export class Boleto {
    @PrimaryGeneratedColumn()
    id_boleto!: number;

    @Column({ type: "integer" })
    id_pasajero!: number;

    @Column({ type: "integer" })
    id_corrida!: number;

    @Column({ type: "integer" })
    id_ruta!: number;

    @Column({ type: "integer" })
    id_asiento!: number;

    @Column({ type: "integer" })
    orden_escala_origen!: number;

    @Column({ type: "integer" })
    orden_escala_destino!: number;

    @Column({ type: "timestamp" })
    fecha_emision!: Date;

    @Column({ type: "timestamp", nullable: true })
    fecha_cancelacion!: Date | null;

    @Column({ type: "varchar", length: 20 })
    estado!: string;

    @Column({ type: "integer", nullable: true })
    id_tarifa!: number | null;

    @Column({ type: "integer", nullable: true })
    id_descuento!: number | null;

    @Column({ type: "numeric", precision: 10, scale: 2, nullable: true })
    precio_base!: string | null;

    @Column({ type: "numeric", precision: 10, scale: 2 })
    monto_descuento!: string;

    @Column({ type: "numeric", precision: 10, scale: 2, nullable: true, insert: false, update: false })
    precio_total!: string | null;

    @ManyToOne(() => Pasajero)
    @JoinColumn({ name: "id_pasajero" })
    pasajero!: Pasajero;

    @ManyToOne(() => Corrida)
    @JoinColumn({ name: "id_corrida" })
    corrida!: Corrida;

    @ManyToOne(() => Asiento)
    @JoinColumn({ name: "id_asiento" })
    asiento!: Asiento;

    @ManyToOne(() => Tarifa)
    @JoinColumn({ name: "id_tarifa" })
    tarifa!: Tarifa | null;

    @ManyToOne(() => Descuento)
    @JoinColumn({ name: "id_descuento" })
    descuento!: Descuento | null;

    @OneToMany(() => Pago, (pago) => pago.boleto)
    pagos!: Pago[];
}