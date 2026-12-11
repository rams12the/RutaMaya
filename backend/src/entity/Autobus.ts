import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("autobus")
export class Autobus {
    @PrimaryGeneratedColumn()
    id_autobus!: number;

    @Column({ type: "varchar", length: 20, unique: true })
    numero_economico!: string;

    @Column({ type: "varchar", length: 20, unique: true })
    placa!: string;

    @Column({ type: "varchar", length: 100 })
    modelo!: string;

    @Column({ type: "varchar", length: 20 })
    tipo_licencia_requerida!: string;

    @Column({ type: "varchar", length: 30 })
    estado!: string;
}