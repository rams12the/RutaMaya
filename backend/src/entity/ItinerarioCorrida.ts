import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Corrida } from "./Corrida";
import { Escala } from "./Escala";

@Entity("itinerario_corrida")
export class ItinerarioCorrida {
    @PrimaryGeneratedColumn()
    id_itinerario!: number;

    @Column({ type: "integer" })
    id_corrida!: number;

    @Column({ type: "integer" })
    id_escala!: number;

    @Column({ type: "integer" })
    id_ruta!: number;

    @Column({ type: "timestamp", nullable: true })
    hora_llegada_prog!: Date | null;

    @Column({ type: "timestamp", nullable: true })
    hora_salida_prog!: Date | null;

    @Column({ type: "timestamp", nullable: true })
    hora_llegada_real!: Date | null;

    @Column({ type: "timestamp", nullable: true })
    hora_salida_real!: Date | null;

    @ManyToOne(() => Corrida, (corrida) => corrida.itinerario)
    @JoinColumn({ name: "id_corrida" })
    corrida!: Corrida;

    @ManyToOne(() => Escala)
    @JoinColumn({ name: "id_escala" })
    escala!: Escala;
}