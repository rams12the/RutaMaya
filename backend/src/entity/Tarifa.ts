import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("tarifa")
export class Tarifa {
    @PrimaryGeneratedColumn()
    id_tarifa!: number;

    @Column({ type: "integer" })
    id_ruta!: number;

    @Column({ type: "integer" })
    id_tipo_servicio!: number;

    @Column({ type: "integer" })
    orden_escala_origen!: number;

    @Column({ type: "integer" })
    orden_escala_destino!: number;

    @Column({ type: "numeric", precision: 10, scale: 2 })
    precio!: string;

    @Column({ type: "boolean" })
    activa!: boolean;
}