// MECATECH · Portal de clientes · configuración
window.PORTAL_CONFIG = {
  // Id. de aplicación (cliente) del registro "Portal clientes Mecatech" en Microsoft Entra
  clientId: '29528441-a9b2-41f1-81a2-57ac82a09e7e',
  // Id. de directorio (inquilino) de Mecatech SRL
  tenantId: '4a41f1c0-ed76-432a-833a-d966b4383c08',
  // Cada cliente: huella del email -> enlace cifrado a su carpeta (solo se puede leer conociendo el email).
  // Administradores de Mecatech (huella del email): eligen cualquier cliente de la carpeta del portal
  admins: {
    'edf579fba35100ac78aeef099aea61c8042f3d56462445ee14c31ea73eadc0f2': 'me',
    '67daecaac0bea6fc56a694007e6f1677dfc52810bb8dfcb30c7b6432acabb125': 'enc:yzAJZsGZ3EBQBOZsAA3Atm8v9bh+DXzVwpqnJllwFAmsYyfHQCrDpjUvdFf/CaMQM/wiw8SRm/Tp5VAabylxTGeVeA4ELw=='
  },
  carpetaAdmin: '4. Trabajos Realizados_nuevo/1_Informes_PDF/_Portal clientes',
  clientes: {
    '391f677c108d20b16cba9c87f68913b02a1018f7259eccac03797762c04b0356': 'enc:Z52DbVgoAvU2mgzAhP4c8dHtGGEpYpDkE05SZvoSvJZfw40rB93rzrB/65DciBSOIi/1xtRCw9Hj3fvwbi9Xfx21jrUVa/7wcmW3ZwfR0jL60Ka6riMy7kCA9hTmxjxwFnuwfNjA13+XluGw1Dz3VrAdDqTJXDPnHzDauvzndkYXEx4VU7t2EQHwogohnvqCbhin1q7x/ibTmtAfj8RYeWM/9N4jUxavaB7wMt0uEPHqaWPrXUuYSzP1xQpnCLiuSFqRvdBXVwCyuggpz9r1bBIKiPHE4mqsoy7bYfMeb8k3z+phEWFJ22Ol70KhwRB8trFKlf1R+O/RxCdduIbLRf831rjQbL6B5xLjpdWgDdah89bugkDg6EpMoo6a6J93Qe/hOSRfizrZ8TOApDnbWVr7dsOhs9e/jp517sHpxVx9mfrQOcZfc9FIvxKM4B7mzMdV2O7m2n1mK2gUY8NAXxm/4MSr2Gi9Wz/5IxlgRa6ecEFB7VBlUunle/AbYl9X8Y6M7wBemJzn4Du4MfrbUfn2CiCq+/pnZYC7Gq4KA/cmpYAlI838jO8VsdVXdJQeww8o9e4T7jgWZQzQKK+bp02ZtmrB+TruUwIZSmO5PC+LE/FPQDTl9a/+/+koalfSpCg3UTxXdSCal7dQzOdAMNrKrDbsPhJr41IcGzxJBSoQFITu6hQ='
  }
};
