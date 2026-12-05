import { LegalDocumentLayout } from '../components/legal/LegalDocumentLayout';

export function PrivacyPolicy() {
  return (
    <LegalDocumentLayout
      title="Política de Privacidade"
      intro="Este documento explica quais dados são usados no BichoAumigo, para quais finalidades, o que fica público e como você pode exercer seus direitos. Ele descreve a versão atual do serviço."
    >
      <section className="legal-section">
        <h2>1. Quem é responsável pelos dados</h2>
        <p>
          O controlador informado do BichoAumigo é a Sociedade de Apoio Animal BichoAumigo, com
          atuação informada em Recife/PE. Para dúvidas, pedidos ou exercício de direitos
          relacionados a dados pessoais, escreva para{' '}
          <a href="mailto:bichoaumigo@ong.com">bichoaumigo@ong.com</a>.
        </p>
      </section>

      <section className="legal-section">
        <h2>2. Dados tratados</h2>
        <p>Dependendo de como você usa a plataforma, podemos tratar:</p>
        <ul>
          <li>
            <strong>Cadastro e autenticação:</strong> nome, e-mail, senha gerenciada pelo Supabase
            Auth, telefone, CPF ou CNPJ, tipo de conta e, para pessoa física, data de nascimento e
            gênero opcional.
          </li>
          <li>
            <strong>Perfil:</strong> telefone, biografia, foto de perfil e, se você preencher,
            endereço, CEP e localização.
          </li>
          <li>
            <strong>Anúncios de animais:</strong> nome, espécie, raça, sexo, idade aproximada,
            porte, descrição, cuidados de saúde, localização e fotos.
          </li>
          <li>
            <strong>Apadrinhamento:</strong> modalidade escolhida, valor ou item, mensagem opcional,
            status e data do registro. Se você estiver autenticado, o registro pode ser associado ao
            seu perfil; visitantes podem registrar apoio sem essa associação.
          </li>
          <li>
            <strong>Dados no dispositivo:</strong> favoritos, preferências de acessibilidade,
            notificações e privacidade, além da sessão de autenticação, são armazenados no navegador
            por meio do armazenamento local.
          </li>
        </ul>
        <p>
          Não recebemos nem processamos o pagamento de apadrinhamentos. O registro de interesse não
          comprova transferência ou entrega.
        </p>
      </section>

      <section className="legal-section">
        <h2>3. Para que usamos os dados</h2>
        <p>
          Usamos os dados para criar e proteger contas, manter perfis e anúncios, permitir contato
          entre pessoas interessadas e responsáveis pelos animais, registrar intenções de
          apadrinhamento, enviar mensagens necessárias à confirmação e recuperação da conta,
          responder solicitações, cumprir obrigações legais e prevenir uso indevido. O tratamento
          deve se apoiar na hipótese legal aplicável a cada finalidade, nos termos da legislação de
          proteção de dados.
        </p>
      </section>

      <section className="legal-section">
        <h2>4. Cookies e armazenamento no navegador</h2>
        <p>
          A sessão do Supabase Auth, os favoritos e as preferências do site são mantidos no
          armazenamento local do navegador. Apagar esses dados pode encerrar sua sessão ou remover
          favoritos e preferências salvos neste dispositivo. A versão atual não usa essas
          preferências para controlar a exibição pública dos anúncios. Serviços externos acionados
          por você podem usar cookies ou tecnologias próprias, conforme suas políticas.
        </p>
      </section>

      <section className="legal-section">
        <h2>5. O que fica público</h2>
        <p>
          Anúncios e perfis de responsáveis são públicos. Eles podem exibir nome de perfil, foto,
          biografia, telefone/WhatsApp, localização aproximada e as informações e imagens do animal.
          Quando o responsável habilita o apadrinhamento, a chave Pix cadastrada para aquele pet e
          suas necessidades também ficam visíveis. O endereço completo, CPF/CNPJ, data de nascimento
          e e-mail não são exibidos nas páginas públicas do serviço.
        </p>
        <p>
          A contagem pública de padrinhos mostra apenas um total. Os registros individuais de apoio
          ficam disponíveis ao padrinho autenticado e ao responsável pelo animal, conforme as regras
          de acesso da plataforma. As opções de privacidade em Configurações são atualmente salvas
          neste dispositivo e ainda não controlam a visibilidade dos anúncios; não as utilize como
          garantia de ocultação de telefone ou localização.
        </p>
      </section>

      <section className="legal-section">
        <h2>6. Compartilhamento e serviços externos</h2>
        <p>
          O BichoAumigo utiliza Supabase para autenticação, banco de dados e armazenamento de
          arquivos. Conforme os recursos usados, você também pode interagir com Google para login,
          ViaCEP para consulta de CEP, WhatsApp para contato direto, Google Fonts e imagens do
          Unsplash. Esses serviços podem receber dados técnicos de conexão e as informações
          necessárias à operação do recurso que você acionou, e tratam dados segundo suas próprias
          políticas. A localização do processamento depende da configuração e da infraestrutura de
          cada provedor.
        </p>
        <p>
          Ao consultar um CEP, o número informado é enviado ao ViaCEP. Ao abrir um contato de
          WhatsApp, a mensagem preparada e os dados necessários ao contato são enviados ao WhatsApp.
          O BichoAumigo não controla as práticas de privacidade desses serviços externos.
        </p>
      </section>

      <section className="legal-section">
        <h2>7. Armazenamento, segurança e exclusão</h2>
        <p>
          Os dados de conta, perfil, anúncios e apadrinhamento são armazenados no Supabase.
          Favoritos e preferências do site permanecem no armazenamento local do navegador e podem
          não acompanhar você em outro dispositivo. As fotos de anúncios e de perfil usam links
          públicos para que possam aparecer nas páginas correspondentes.
        </p>
        <p>
          Aplicamos controles de autenticação e regras de acesso no banco de dados. Nenhum serviço
          conectado à internet pode prometer segurança absoluta. Em Configurações, você pode
          solicitar a exclusão da conta; o pedido é encaminhado para análise e não apaga os dados
          imediatamente. Alguns registros podem ser mantidos pelo período necessário para analisar o
          pedido, cumprir obrigações legais ou resguardar direitos.
        </p>
      </section>

      <section className="legal-section">
        <h2>8. Seus direitos</h2>
        <p>
          Nos termos da legislação aplicável, você pode solicitar confirmação de tratamento, acesso,
          correção, informação sobre compartilhamento, anonimização, bloqueio ou eliminação quando
          cabíveis, portabilidade, oposição e revisão de decisões automatizadas, além de informações
          sobre consentimento quando essa for a base utilizada. Para isso, escreva para{' '}
          <a href="mailto:bichoaumigo@ong.com">bichoaumigo@ong.com</a> e informe como podemos
          localizar sua conta. Alguns dados também podem ser atualizados em Meu Perfil.
        </p>
      </section>

      <section className="legal-section">
        <h2>9. Crianças, mudanças e contato</h2>
        <p>
          O cadastro solicita dados de identificação e data de nascimento. Menores de idade devem
          utilizar a plataforma com a orientação e autorização de seu responsável legal, que deve
          acompanhar o uso e o envio de dados pessoais.
        </p>
        <p>
          Podemos atualizar este texto quando o serviço ou suas práticas mudarem. A versão vigente
          será publicada nesta página com a data da última atualização. Se tiver dúvidas, use o
          contato indicado no início e no fim desta política.
        </p>
      </section>
    </LegalDocumentLayout>
  );
}
