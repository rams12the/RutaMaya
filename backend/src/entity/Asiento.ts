import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("asiento")
export class Asiento {
    @PrimaryGeneratedColumn()
    id_asiento!: number;

    @Column({ type: "integer" })
    id_autobus!: number;

    @Column({ type: "integer" })
    numero!: number;

    @Column({ type: "boolean" })
    activo!: boolean;
}