import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Terminal } from "./Terminal";

@Entity("anden")
export class Anden {
    @PrimaryGeneratedColumn()
    id_anden!: number;

    @Column({ type: "integer" })
    id_terminal!: number;

    @Column({ type: "integer" })
    numero!: number;

    @Column({ type: "varchar", length: 20 })
    tipo!: string;

    @Column({ type: "integer" })
    cupo_maximo!: number;

    @Column({ type: "boolean" })
    activo!: boolean;

    @ManyToOne(() => Terminal)
    @JoinColumn({ name: "id_terminal" })
    terminal!: Terminal;
}