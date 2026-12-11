import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("descuento")
export class Descuento {
    @PrimaryGeneratedColumn()
    id_descuento!: number;

    @Column({ type: "varchar", length: 50 })
    nombre!: string;

    @Column({ type: "varchar", length: 200, nullable: true })
    descripcion!: string | null;

    @Column({ type: "numeric", precision: 5, scale: 2 })
    porcentaje!: string;

    @Column({ type: "boolean" })
    activo!: boolean;
}