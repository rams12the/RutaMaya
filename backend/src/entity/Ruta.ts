import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Escala } from "./Escala";

@Entity("ruta")
export class Ruta {
    @PrimaryGeneratedColumn()
    id_ruta!: number;

    @Column({ type: "varchar", length: 150 })
    nombre!: string;

    @Column({ type: "boolean" })
    activa!: boolean;

    @OneToMany(() => Escala, (escala) => escala.ruta)
    escalas!: Escala[];
}