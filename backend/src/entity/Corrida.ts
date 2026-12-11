import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { Ruta } from "./Ruta";
import { TipoServicio } from "./TipoServicio";
import { ItinerarioCorrida } from "./ItinerarioCorrida";

@Entity("corrida")
export class Corrida {
    @PrimaryGeneratedColumn()
    id_corrida!: number;

    @Column({ type: "integer" })
    id_ruta!: number;

    @Column({ type: "integer" })
    id_tipo_servicio!: number;

    @Column({ type: "timestamp" })
    fecha_hora_salida_prog!: Date;

    @Column({ type: "timestamp" })
    fecha_hora_llegada_prog!: Date;

    @Column({ type: "varchar", length: 30 })
    estado!: string;

    @ManyToOne(() => Ruta)
    @JoinColumn({ name: "id_ruta" })
    ruta!: Ruta;

    @ManyToOne(() => TipoServicio)
    @JoinColumn({ name: "id_tipo_servicio" })
    tipo_servicio!: TipoServicio;

    @OneToMany(() => ItinerarioCorrida, (itinerario) => itinerario.corrida)
    itinerario!: ItinerarioCorrida[];
}