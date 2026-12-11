import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Ruta } from "./Ruta";
import { Terminal } from "./Terminal";

@Entity("escala")
export class Escala {
    @PrimaryGeneratedColumn()
    id_escala!: number;

    @Column({ type: "integer" })
    id_ruta!: number;

    @Column({ type: "integer" })
    id_terminal!: number;

    @Column({ type: "integer" })
    orden!: number;

    @Column({ type: "numeric", precision: 8, scale: 2 })
    distancia_km!: string;

    @Column({ type: "integer" })
    tiempo_estimado_minutos!: number;

    @ManyToOne(() => Ruta, (ruta) => ruta.escalas)
    @JoinColumn({ name: "id_ruta" })
    ruta!: Ruta;

    @ManyToOne(() => Terminal)
    @JoinColumn({ name: "id_terminal" })
    terminal!: Terminal;
}